package com.vouch.WebAPI.Controller;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Two things worth confirming empirically rather than trusting by reading
 * the code, given how this session already caught one silent-non-persistence
 * bug (the purchase mappedBy issue) and one status/annotation mismatch
 * (ProblemDetail vs @ResponseStatus):
 *
 * 1. CouponDto.endDate carries @FutureOrPresent so *creating* a coupon with
 *    a past endDate is rejected. That constraint lives on the same DTO this
 *    endpoint returns - but @Valid/@Validated only triggers Bean Validation
 *    on a method's return value when @Valid annotates the method itself,
 *    which updateCouponQuantity does not do (only its @RequestParam quantity
 *    is constrained). So updating the quantity on an already-expired coupon
 *    must still succeed - the constraint should not leak onto reads.
 * 2. updateCouponQuantity's service method has no explicit
 *    couponRepository.save(...) call - it relies on @Transactional
 *    dirty-checking to flush the mutated managed entity. Confirm the new
 *    amount is actually persisted, not just returned in the response body.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UpdateCouponQuantityTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CouponRepository couponRepository;

    @Test
    void updatingQuantityOnAnExpiredCoupon_stillSucceeds() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("expired-qty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now().minusMonths(2))
                .endDate(LocalDate.now().minusDays(1)) // already expired
                .amount(5)
                .description("x")
                .price(BigDecimal.valueOf(9.99))
                .company(company)
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(put("/api/companies/me/coupons/{uuid}/amount", coupon.getUuid())
                        .header("Authorization", "Bearer " + token)
                        .param("quantity", "3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amount").value(3));
    }

    @Test
    void updatingQuantity_isActuallyPersistedNotJustReturned() throws Exception {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("persist-qty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(5)
                .description("x")
                .price(BigDecimal.valueOf(9.99))
                .company(company)
                .build());
        String token = jwtService.generateToken(company.getUuid(), Role.COMPANY);

        mockMvc.perform(put("/api/companies/me/coupons/{uuid}/amount", coupon.getUuid())
                        .header("Authorization", "Bearer " + token)
                        .param("quantity", "42"))
                .andExpect(status().isOk());

        // Bypass any first-level cache confusion by re-reading through the
        // repository, in a still-open transaction, the same way the "amount
        // was never saved" class of bug would actually surface.
        Coupon reloaded = couponRepository.findByUuid(coupon.getUuid()).orElseThrow();
        assertThat(reloaded.getAmount()).isEqualTo(42);
    }

    @Test
    void updatingQuantityOnAnotherCompanysCoupon_isNotFound() throws Exception {
        Company owner = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("owner-qty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        Company otherCompany = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("H&M")
                .email("other-qty+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(5)
                .description("x")
                .price(BigDecimal.valueOf(9.99))
                .company(owner)
                .build());
        String otherCompanyToken = jwtService.generateToken(otherCompany.getUuid(), Role.COMPANY);

        // 404, not 409/403: a coupon that exists but belongs to a different
        // company reads the same to the caller as one that doesn't exist at
        // all - see CompanyAdvice.handleCouponNotBelongToCompanyException.
        mockMvc.perform(put("/api/companies/me/coupons/{uuid}/amount", coupon.getUuid())
                        .header("Authorization", "Bearer " + otherCompanyToken)
                        .param("quantity", "3"))
                .andExpect(status().isNotFound());

        // Untouched - the rejected request must not have mutated it.
        Coupon reloaded = couponRepository.findByUuid(coupon.getUuid()).orElseThrow();
        assertThat(reloaded.getAmount()).isEqualTo(5);
    }
}
