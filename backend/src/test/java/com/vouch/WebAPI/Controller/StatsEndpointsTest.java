package com.vouch.WebAPI.Controller;

import com.vouch.Data.Entity.Admin;
import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.AdminRepository;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.Security.JwtService;
import com.vouch.Security.Role;
import com.vouch.Service.CustomerProjectService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Both /stats endpoints are plain read-only aggregations over data other
 * endpoints already create for other reasons (Coupon, Purchase) - these
 * tests go through the real purchase flow (CustomerProjectService, not a
 * hand-built Purchase entity) so the numbers asserted are exactly what a
 * real company/admin dashboard would see, not a shortcut around it.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class StatsEndpointsTest {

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
    private AdminRepository adminRepository;
    @Autowired
    private CustomerProjectService customerService;

    @Test
    void companyStats_withNoCouponsOrPurchases_returnsAllZeros() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Empty Co")
                .email("stats-empty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(get("/api/companies/me/stats").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCoupons").value(0))
                .andExpect(jsonPath("$.remainingInventory").value(0))
                .andExpect(jsonPath("$.unitsSold").value(0))
                .andExpect(jsonPath("$.revenue").value(0));
    }

    @Test
    void companyStats_reflectRemainingInventoryAndActualPurchases() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("stats-company+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());

        Coupon sneakers = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Fashion")
                .title("Sneakers Deal")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                // purchaseCoupon() below decrements this by 1 as a side
                // effect, so remaining inventory ends up 10 - 1 = 9, not 10.
                .amount(10)
                .description("x")
                .price(BigDecimal.valueOf(29.99))
                .company(company)
                .customers(new HashSet<>())
                .build());
        couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Fashion")
                .title("Untouched Deal")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(4)
                .description("x")
                .price(BigDecimal.valueOf(10.00))
                .company(company)
                .customers(new HashSet<>())
                .build());

        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("stats-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
        customerService.purchaseCoupon(customer.getUuid(), sneakers.getUuid());

        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(get("/api/companies/me/stats").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCoupons").value(2))
                .andExpect(jsonPath("$.remainingInventory").value(9 + 4))
                .andExpect(jsonPath("$.unitsSold").value(1))
                .andExpect(jsonPath("$.revenue").value(29.99));
    }

    @Test
    void companyStats_onlyCountsThatCompanysOwnCouponsAndPurchases() throws Exception {
        Company companyA = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Company A")
                .email("stats-a+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        Company companyB = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Company B")
                .email("stats-b+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Fashion")
                .title("Company B's Deal")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(50)
                .description("x")
                .price(BigDecimal.valueOf(5.00))
                .company(companyB)
                .customers(new HashSet<>())
                .build());

        String tokenA = jwtService.generateToken(companyA.getUuid(), Role.COMPANY);

        mockMvc.perform(get("/api/companies/me/stats").header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCoupons").value(0))
                .andExpect(jsonPath("$.remainingInventory").value(0));
    }

    @Test
    void adminStats_reflectSystemWideCounts() throws Exception {
        Admin admin = adminRepository.save(Admin.builder()
                .uuid(UUID.randomUUID())
                .name("Root Admin")
                .email("stats-admin+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .build());
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("stats-admin-company+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("stats-admin-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Fashion")
                .title("Deal")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(10)
                .description("x")
                .price(BigDecimal.valueOf(15.00))
                .company(company)
                .customers(new HashSet<>())
                .build());
        customerService.purchaseCoupon(customer.getUuid(), coupon.getUuid());

        String token = jwtService.generateToken(admin.getUuid(), Role.ADMIN);

        mockMvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCompanies").value(1))
                .andExpect(jsonPath("$.totalCustomers").value(1))
                .andExpect(jsonPath("$.totalCoupons").value(1))
                .andExpect(jsonPath("$.totalPurchases").value(1));
    }

    @Test
    void statsEndpoints_rejectTheWrongRole() throws Exception {
        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("stats-wrong-role+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
        String customerToken = jwtService.generateToken(customer.getUuid(), Role.CUSTOMER);

        mockMvc.perform(get("/api/companies/me/stats").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());
    }
}
