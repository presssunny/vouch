package com.vouch.Service;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Entity.Purchase;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.Data.Repository.PurchaseRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Proves the reason Purchase exists: it must outlive the Coupon row it was
 * made against, since the expired-coupon cron hard-deletes that row (and
 * its customer_coupon link) every minute.
 */
@SpringBootTest
@Transactional
class PurchaseHistoryTest {

    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private CouponRepository couponRepository;
    @Autowired
    private PurchaseRepository purchaseRepository;
    @Autowired
    private CustomerProjectService customerService;

    @Test
    void purchaseRecord_survivesTheCouponBeingExpiredAndDeletedByTheCron() {
        Company company = companyRepository.save(Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("purchase-history+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .build());

        Customer customer = customerRepository.save(Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("purchase-history-customer+" + UUID.randomUUID() + "@example.com")
                .password("irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build());

        Coupon coupon = couponRepository.save(Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now().minusMonths(2))
                .endDate(LocalDate.now().minusDays(1)) // already expired
                .amount(5)
                .description("Test coupon")
                .price(BigDecimal.valueOf(29.90))
                .company(company)
                .customers(new HashSet<>())
                .build());

        customerService.purchaseCoupon(customer.getUuid(), coupon.getUuid());

        List<Purchase> beforeCron = purchaseRepository.findByCustomer_UuidOrderByPurchasedAtDesc(customer.getUuid());
        assertThat(beforeCron).hasSize(1);
        assertThat(beforeCron.get(0).getCouponTitle()).isEqualTo("50% Off");
        assertThat(beforeCron.get(0).getPricePaid()).isEqualByComparingTo(BigDecimal.valueOf(29.90));

        // Simulate what Scheduled.deleteExpiredCoupons() does every minute.
        couponRepository.deletePurchaseLinksForExpiredCoupons(LocalDate.now());
        couponRepository.deleteExpiredCoupons(LocalDate.now());

        assertThat(couponRepository.findByUuid(coupon.getUuid()))
                .as("the coupon itself is gone, as expected")
                .isEmpty();

        List<Purchase> afterCron = purchaseRepository.findByCustomer_UuidOrderByPurchasedAtDesc(customer.getUuid());
        assertThat(afterCron)
                .as("the purchase record must survive the coupon's deletion")
                .hasSize(1);
        assertThat(afterCron.get(0).getCouponUuid()).isEqualTo(coupon.getUuid());
        assertThat(afterCron.get(0).getCouponTitle()).isEqualTo("50% Off");
    }
}
