package com.vouch.WebAPI.Controller;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * All of these are unauthenticated on purpose - the whole point of the
 * catalog is that it doesn't require a token.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class CouponCatalogTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CouponRepository couponRepository;

    private Company company() {
        return companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("catalog+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant")
                .build());
    }

    private Coupon coupon(Company company, String category, String title, BigDecimal price, LocalDate endDate) {
        return couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category(category)
                .title(title)
                .startDate(LocalDate.now().minusDays(1))
                .endDate(endDate)
                .amount(5)
                .description("x")
                .price(price)
                .company(company)
                .build());
    }

    @Test
    void browse_withNoFilters_excludesExpiredCoupons() throws Exception {
        Company company = company();
        coupon(company, "Clothing", "Active Coupon", BigDecimal.valueOf(10), LocalDate.now().plusMonths(1));
        coupon(company, "Clothing", "Expired Coupon", BigDecimal.valueOf(10), LocalDate.now().minusDays(1));

        mockMvc.perform(get("/api/coupons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.title=='Active Coupon')]").exists())
                .andExpect(jsonPath("$.content[?(@.title=='Expired Coupon')]").doesNotExist());
    }

    @Test
    void browse_filtersByCategoryCaseInsensitively() throws Exception {
        Company company = company();
        coupon(company, "Clothing", "A Shirt", BigDecimal.valueOf(10), LocalDate.now().plusMonths(1));
        coupon(company, "Electronics", "A Laptop", BigDecimal.valueOf(500), LocalDate.now().plusMonths(1));

        mockMvc.perform(get("/api/coupons").param("category", "clothing"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.title=='A Shirt')]").exists())
                .andExpect(jsonPath("$.content[?(@.title=='A Laptop')]").doesNotExist());
    }

    @Test
    void browse_filtersByPriceRange() throws Exception {
        Company company = company();
        coupon(company, "Clothing", "Cheap", BigDecimal.valueOf(5), LocalDate.now().plusMonths(1));
        coupon(company, "Clothing", "Expensive", BigDecimal.valueOf(500), LocalDate.now().plusMonths(1));

        mockMvc.perform(get("/api/coupons").param("minPrice", "1").param("maxPrice", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.title=='Cheap')]").exists())
                .andExpect(jsonPath("$.content[?(@.title=='Expensive')]").doesNotExist());
    }

    @Test
    void getByUuid_returnsAnActiveCoupon() throws Exception {
        Company company = company();
        Coupon coupon = coupon(company, "Clothing", "A Shirt", BigDecimal.valueOf(10), LocalDate.now().plusMonths(1));

        mockMvc.perform(get("/api/coupons/{uuid}", coupon.getUuid()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("A Shirt"));
    }

    @Test
    void getByUuid_returns404ForAnExpiredCoupon() throws Exception {
        Company company = company();
        Coupon coupon = coupon(company, "Clothing", "Expired", BigDecimal.valueOf(10), LocalDate.now().minusDays(1));

        mockMvc.perform(get("/api/coupons/{uuid}", coupon.getUuid()))
                .andExpect(status().isNotFound());
    }

    @Test
    void getByUuid_returns404ForANonexistentCoupon() throws Exception {
        mockMvc.perform(get("/api/coupons/{uuid}", UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }
}
