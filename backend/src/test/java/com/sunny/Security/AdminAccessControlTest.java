package com.sunny.Security;

import com.sunny.Config.AdminBootstrapRunner;
import com.sunny.Data.Entity.Admin;
import com.sunny.Data.Entity.Company;
import com.sunny.Data.Entity.Customer;
import com.sunny.Data.Repository.AdminRepository;
import com.sunny.Data.Repository.CompanyRepository;
import com.sunny.Data.Repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AdminAccessControlTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private AdminRepository adminRepository;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void bootstrapRunner_createsNothingWithoutCredentials_andIsIdempotentOnceCreated() {
        AdminBootstrapRunner emptyEnv = new AdminBootstrapRunner(adminRepository, passwordEncoder, "", "Admin", "");
        emptyEnv.run();
        assertThat(adminRepository.count()).isZero();

        AdminBootstrapRunner withCredentials = new AdminBootstrapRunner(
                adminRepository, passwordEncoder, "root-admin@example.com", "Root Admin", "a-strong-password");
        withCredentials.run();
        assertThat(adminRepository.count()).isEqualTo(1);

        withCredentials.run(); // must not create a second one
        assertThat(adminRepository.count()).isEqualTo(1);
    }

    @Test
    void adminEndpoint_returns200ForAnAdminToken_andListsCompaniesAndCustomers() throws Exception {
        Admin admin = seedAdmin();
        companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("admin-list+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("admin-list-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());

        String token = jwtService.generateToken(admin.getUuid(), Role.ADMIN);

        mockMvc.perform(get("/api/admin/companies").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/customers").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpoint_returns403ForAValidButNonAdminToken() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("admin-deny+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .coupons(new HashSet<>())
                .build());
        String companyToken = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(get("/api/admin/companies").header("Authorization", "Bearer " + companyToken))
                .andExpect(status().isForbidden());
    }

    private Admin seedAdmin() {
        return adminRepository.save(Admin.builder()
                .uuid(UUID.randomUUID())
                .name("Root Admin")
                .email("admin-seed+" + UUID.randomUUID() + "@example.com")
                .password(passwordEncoder.encode("irrelevant-here"))
                .build());
    }
}
