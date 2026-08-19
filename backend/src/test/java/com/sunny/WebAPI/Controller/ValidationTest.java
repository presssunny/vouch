package com.sunny.WebAPI.Controller;

import com.sunny.Data.Entity.Company;
import com.sunny.Data.Repository.CompanyRepository;
import com.sunny.Security.JwtService;
import com.sunny.Security.Role;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ValidationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private CompanyRepository companyRepository;

    @Test
    void login_withBlankEmail_returns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("""
                                {"email":"","password":"whatever","type":0}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void createCoupon_withBlankTitleAndNonPositivePrice_returns400WithFieldErrors() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("validation+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(post("/api/companies/me/coupons")
                        .header("Authorization", "Bearer " + token)
                        .contentType("application/json")
                        .content("""
                                {"category":"Clothing","title":"","startDate":"2020-01-01",
                                 "endDate":"2030-01-01","amount":5,"description":"x","price":0}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.price").exists());
    }

    @Test
    void updateCouponQuantity_withNegativeQuantity_returns400() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("validation-qty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(put("/api/companies/me/coupons/{uuid}/amount", UUID.randomUUID())
                        .header("Authorization", "Bearer " + token)
                        .param("quantity", "-1"))
                .andExpect(status().isBadRequest());
    }
}
