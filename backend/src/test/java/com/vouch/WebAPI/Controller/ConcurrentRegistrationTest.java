package com.vouch.WebAPI.Controller;

import com.vouch.Data.Repository.CustomerRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Reproduces the exact race the application-level "does this email already
 * exist" check in CustomerProjectServiceImpl.register() can't close on its
 * own: two registrations for the same email, both reading "not present"
 * before either commits. Deliberately NOT class-level @Transactional - each
 * request needs its own real, independently-committing transaction (see
 * RegistrationTest for the sequential/rolled-back style used elsewhere;
 * this test needs the opposite). That also means cleanUp() below has to do
 * real work: without a wrapping transaction to roll back, the surviving
 * account would otherwise leak into every test that runs after this one in
 * the same H2 instance (StatsEndpointsTest's exact-count assertions caught
 * this in review - see the commit this test landed in).
 * <p>
 * CyclicBarrier, not just two threads: it forces both requests to actually
 * be in flight together instead of trusting thread scheduling to interleave
 * them by luck.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ConcurrentRegistrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private CustomerRepository customerRepository;

    private String registeredEmail;

    @AfterEach
    void cleanUp() {
        if (registeredEmail != null) {
            customerRepository.findByEmail(registeredEmail).ifPresent(customerRepository::delete);
        }
    }

    @Test
    void twoSimultaneousRegistrationsWithTheSameEmail_exactlyOneSucceeds() throws Exception {
        String email = "concurrent-reg+" + UUID.randomUUID() + "@example.com";
        registeredEmail = email;
        String password = "a-strong-password";
        String bodyA = String.format("""
                {"firstName":"RaceA","lastName":"Test","email":"%s","password":"%s"}""", email, password);
        String bodyB = String.format("""
                {"firstName":"RaceB","lastName":"Test","email":"%s","password":"%s"}""", email, password);

        CyclicBarrier startGate = new CyclicBarrier(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Integer> statuses;
        try {
            Callable<Integer> attemptA = () -> {
                startGate.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post("/api/customers/register")
                                .contentType("application/json").content(bodyA))
                        .andReturn().getResponse().getStatus();
            };
            Callable<Integer> attemptB = () -> {
                startGate.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post("/api/customers/register")
                                .contentType("application/json").content(bodyB))
                        .andReturn().getResponse().getStatus();
            };

            List<Future<Integer>> futures = pool.invokeAll(List.of(attemptA, attemptB));
            statuses = List.of(futures.get(0).get(), futures.get(1).get());
        } finally {
            pool.shutdown();
        }

        // One request created the account (201), the other lost the race
        // to the database's own unique constraint on email and got a
        // clean 409 - not an unhandled 500, and not a duplicate 201.
        assertThat(statuses).containsExactlyInAnyOrder(201, 409);

        // Exactly one row in the database for this email - the real
        // guarantee (the unique constraint), not just "the API only
        // returned one 201."
        assertThat(customerRepository.findByEmail(email)).isPresent();
        long matchingRows = customerRepository.findAll().stream()
                .filter(customer -> customer.getEmail().equals(email))
                .count();
        assertThat(matchingRows).isEqualTo(1);

        // The surviving account isn't left in a broken state - login works
        // normally afterward, same as any other registration.
        String loginBody = String.format("""
                {"email":"%s","password":"%s","type":0}""", email, password);
        mockMvc.perform(post("/api/auth/login")
                        .contentType("application/json").content(loginBody))
                .andExpect(status().isOk());
    }
}
