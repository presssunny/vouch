package com.vouch.WebAPI.Controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class RegistrationTest {

    private static final Pattern BCRYPT_PATTERN = Pattern.compile("^\\$2[aby]\\$.*");

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registeringACompany_returns201WithAWorkingTokenAndAHashedPassword() throws Exception {
        String email = "register-company+" + UUID.randomUUID() + "@example.com";
        String body = String.format("""
                {"name":"Zara","email":"%s","password":"a-strong-password"}""", email);

        MvcResult result = mockMvc.perform(post("/api/companies/register")
                        .contentType("application/json").content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("COMPANY"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        // The password was hashed, not stored as-is.
        String storedPassword = companyRepository.findByEmail(email).orElseThrow().getPassword();
        assertThat(BCRYPT_PATTERN.matcher(storedPassword).matches()).isTrue();

        // The token returned actually works on a protected company endpoint -
        // proves registration really does log the account straight in.
        @SuppressWarnings("unchecked")
        Map<String, String> response = objectMapper.readValue(
                result.getResponse().getContentAsString(), Map.class);

        mockMvc.perform(get("/api/companies/me/coupons")
                        .header("Authorization", "Bearer " + response.get("token")))
                .andExpect(status().isOk());
    }

    @Test
    void registeringACompany_withAnAlreadyUsedEmail_returns409() throws Exception {
        String email = "register-dup+" + UUID.randomUUID() + "@example.com";
        String body = String.format("""
                {"name":"Zara","email":"%s","password":"a-strong-password"}""", email);

        mockMvc.perform(post("/api/companies/register")
                .contentType("application/json").content(body));

        mockMvc.perform(post("/api/companies/register")
                        .contentType("application/json").content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void registeringACompany_withAShortPasswordAndBlankName_returns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/companies/register")
                        .contentType("application/json")
                        .content("""
                                {"name":"","email":"short-pw@example.com","password":"short"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void registeringACustomer_returns201WithAWorkingToken() throws Exception {
        String email = "register-customer+" + UUID.randomUUID() + "@example.com";
        String body = String.format("""
                {"firstName":"Sunny","lastName":"Press","email":"%s","password":"a-strong-password"}""", email);

        MvcResult result = mockMvc.perform(post("/api/customers/register")
                        .contentType("application/json").content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                .andReturn();

        assertThat(customerRepository.findByEmail(email)).isPresent();

        @SuppressWarnings("unchecked")
        Map<String, String> response = objectMapper.readValue(
                result.getResponse().getContentAsString(), Map.class);

        mockMvc.perform(get("/api/customers/me/purchased-coupons")
                        .header("Authorization", "Bearer " + response.get("token")))
                .andExpect(status().isOk());
    }
}
