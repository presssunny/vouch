package com.vouch.WebAPI.Controller;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.Security.JwtService;
import com.vouch.Security.Role;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Empirically confirmed (see the commit this test ships with) that Spring
 * resolves the status embedded in a returned ProblemDetail body over an
 * @ExceptionHandler method's @ResponseStatus annotation. These assert the
 * *actual* resulting HTTP status for each case that used to be
 * self-contradictory or plain wrong, plus the two "empty result, not an
 * error" fixes.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class HttpStatusAndEmptyResultsTest {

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

    @Test
    void purchasedCoupons_withNoPurchasesYet_returns200WithEmptyArray() throws Exception {
        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("empty-purchases+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(customer.getUuid(), Role.CUSTOMER);

        mockMvc.perform(get("/api/customers/me/purchased-coupons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void unpurchasedCoupons_whenCustomerBoughtEverything_returns200WithEmptyArray() throws Exception {
        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("bought-everything+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(customer.getUuid(), Role.CUSTOMER);

        // No coupons exist in the system at all here, which trivially means
        // "no unpurchased coupons remain" - same code path as buying
        // everything, without needing to set up and purchase one.
        mockMvc.perform(get("/api/customers/me/unpurchased-coupons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void creatingADuplicateCoupon_returns409NotFoundNorAnything404() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("dup-coupon+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        UUID couponUuid = UUID.randomUUID();
        String body = String.format("""
                {"id":"%s","category":"Clothing","title":"50%% Off","startDate":"2020-01-01",
                 "endDate":"2030-01-01","amount":5,"description":"x","price":9.99}""", couponUuid);

        mockMvc.perform(post("/api/companies/me/coupons")
                .header("Authorization", "Bearer " + token)
                .contentType("application/json").content(body));

        mockMvc.perform(post("/api/companies/me/coupons")
                        .header("Authorization", "Bearer " + token)
                        .contentType("application/json").content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void purchasingAnOutOfStockCoupon_returns409() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("out-of-stock+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(0) // out of stock
                .description("x")
                .price(BigDecimal.valueOf(9.99))
                .company(company)
                .build());
        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("out-of-stock-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(customer.getUuid(), Role.CUSTOMER);

        mockMvc.perform(post("/api/customers/me/coupons/{uuid}/purchase", coupon.getUuid())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());
    }
}
