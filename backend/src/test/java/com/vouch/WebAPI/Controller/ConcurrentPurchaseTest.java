package com.vouch.WebAPI.Controller;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.Data.Repository.PurchaseRepository;
import com.vouch.Security.JwtService;
import com.vouch.Security.Role;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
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
 * Reproduces the exact race that used to surface as a false 401: two
 * customers, one coupon with amount=1, both purchase requests in flight at
 * once. Goes through real HTTP + real minted JWTs (see SecurityAccessControlTest
 * for why - @WithMockUser would skip JwtAuthenticationFilter, and this bug
 * lived downstream of it, in the security filter chain re-running for
 * Spring Boot's default /error dispatch). Deliberately NOT class-level
 * @Transactional - see ConcurrentRegistrationTest's Javadoc for why; the
 * same reasoning applies here, which is also why cleanUp() below has to do
 * real work in one explicit transaction (TransactionTemplate, not a bare
 * repository call per entity - those each open/close their own transaction,
 * which left a re-fetched Coupon detached by the time it was saved/deleted,
 * itself tripping the very @Version check this test exists to exercise):
 * without cleanup, this test's fixture data would otherwise leak into every
 * test that runs after it in the same H2 instance (StatsEndpointsTest's
 * exact-count assertions caught this in review - see the commit this test
 * landed in).
 */
@SpringBootTest
@AutoConfigureMockMvc
class ConcurrentPurchaseTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private CouponRepository couponRepository;
    @Autowired
    private PurchaseRepository purchaseRepository;
    @Autowired
    private PlatformTransactionManager transactionManager;
    @PersistenceContext
    private EntityManager entityManager;

    private UUID companyUuid;
    private UUID customerAUuid;
    private UUID customerBUuid;
    private UUID couponUuid;

    @AfterEach
    void cleanUp() {
        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            if (couponUuid != null) {
                purchaseRepository.findAll().stream()
                        .filter(purchase -> purchase.getCouponUuid().equals(couponUuid))
                        .forEach(purchaseRepository::delete);
                couponRepository.findByUuid(couponUuid).ifPresent(coupon -> {
                    entityManager.createNativeQuery("DELETE FROM customer_coupon WHERE coupon_id = :couponId")
                            .setParameter("couponId", coupon.getId())
                            .executeUpdate();
                    couponRepository.delete(coupon);
                });
            }
            if (customerAUuid != null) {
                customerRepository.findByUuid(customerAUuid).ifPresent(customerRepository::delete);
            }
            if (customerBUuid != null) {
                customerRepository.findByUuid(customerBUuid).ifPresent(customerRepository::delete);
            }
            if (companyUuid != null) {
                companyRepository.findByUuid(companyUuid).ifPresent(companyRepository::delete);
            }
        });
    }

    @Test
    void twoCustomersPurchasingTheLastUnitSimultaneously_exactlyOneSucceeds() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("concurrent-purchase-company+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .build());
        companyUuid = company.getUuid();

        Customer customerA = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("RaceA")
                .lastName("Test")
                .email("concurrent-purchase-a+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
        customerAUuid = customerA.getUuid();

        Customer customerB = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("RaceB")
                .lastName("Test")
                .email("concurrent-purchase-b+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
        customerBUuid = customerB.getUuid();

        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Audit")
                .title("Last Unit")
                .startDate(LocalDate.now().minusDays(1))
                .endDate(LocalDate.now().plusMonths(1))
                .amount(1)
                .description("amount=1, concurrency test")
                .price(BigDecimal.valueOf(9.99))
                .company(company)
                .customers(new HashSet<>())
                .build());
        couponUuid = coupon.getUuid();

        String tokenA = jwtService.generateToken(customerA.getUuid(), Role.CUSTOMER);
        String tokenB = jwtService.generateToken(customerB.getUuid(), Role.CUSTOMER);
        String purchaseUrl = "/api/customers/me/coupons/" + coupon.getUuid() + "/purchase";

        CyclicBarrier startGate = new CyclicBarrier(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        List<Integer> statuses;
        try {
            Callable<Integer> purchaseA = () -> {
                startGate.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post(purchaseUrl).header("Authorization", "Bearer " + tokenA))
                        .andReturn().getResponse().getStatus();
            };
            Callable<Integer> purchaseB = () -> {
                startGate.await(5, TimeUnit.SECONDS);
                return mockMvc.perform(post(purchaseUrl).header("Authorization", "Bearer " + tokenB))
                        .andReturn().getResponse().getStatus();
            };

            List<Future<Integer>> futures = pool.invokeAll(List.of(purchaseA, purchaseB));
            statuses = List.of(futures.get(0).get(), futures.get(1).get());
        } finally {
            pool.shutdown();
        }

        // Exactly one purchase succeeds, the other gets a clean 409 - never
        // a 401. A 401 here is exactly the bug this test guards against: an
        // unhandled OptimisticLockingFailureException used to fall through
        // to Spring Boot's default error handling, whose /error dispatch
        // re-ran the security filter chain as an anonymous request and
        // rejected it - even though the losing customer's token was, and
        // still is, perfectly valid.
        assertThat(statuses).containsExactlyInAnyOrder(200, 409);

        // Stock ends at exactly 0, never negative - no oversell.
        Coupon reloaded = couponRepository.findByUuid(coupon.getUuid()).orElseThrow();
        assertThat(reloaded.getAmount()).isZero();

        // Exactly one Purchase record exists for this coupon.
        long purchaseCount = purchaseRepository.findAll().stream()
                .filter(purchase -> purchase.getCouponUuid().equals(coupon.getUuid()))
                .count();
        assertThat(purchaseCount).isEqualTo(1);

        // Both tokens are still treated as valid afterward - including the
        // losing customer's. Whichever of A/B lost the race gets a business
        // rejection (already-purchased if they won, out-of-stock if they
        // didn't), never an auth failure - proving their session was never
        // invalidated by losing the race.
        mockMvc.perform(post(purchaseUrl).header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isConflict());
        mockMvc.perform(post(purchaseUrl).header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isConflict());
    }
}
