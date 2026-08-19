package com.vouch.Security;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end proof that filter -> SecurityContext -> controller -> role
 * check actually works, using real minted JWTs sent as a header -
 * deliberately not @WithMockUser, which injects an Authentication directly
 * into the context and would skip JwtAuthenticationFilter (and therefore
 * the thing this commit added) entirely.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SecurityAccessControlTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;

    @Test
    void companyEndpoint_returns200ForAMatchingCompanyToken() throws Exception {
        Company company = seedCompany();
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(get("/api/companies/me/coupons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void companyEndpoint_returns401WithNoToken() throws Exception {
        mockMvc.perform(get("/api/companies/me/coupons"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void companyEndpoint_returns403ForAValidButWrongRoleToken() throws Exception {
        // Proves this is a real allow-list role check, not the old
        // SessionManager's deny-list (see Coupon Backend Audit, ss.11) -
        // a CUSTOMER token must not reach a /api/companies/** endpoint.
        Customer customer = seedCustomer();
        String token = jwtService.generateToken(customer.getUuid(), Role.CUSTOMER);

        mockMvc.perform(get("/api/companies/me/coupons")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    private Company seedCompany() {
        return companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("access-control+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
    }

    private Customer seedCustomer() {
        return customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("access-control-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());
    }
}
