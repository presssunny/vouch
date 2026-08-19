package com.sunny.Service;

import com.sunny.Data.Entity.Company;
import com.sunny.Data.Entity.Coupon;
import com.sunny.Data.Entity.Customer;
import com.sunny.Data.Repository.CompanyRepository;
import com.sunny.Data.Repository.CouponRepository;
import com.sunny.Data.Repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

/**
 * Regression coverage for the Coupon<->Customer cascade bug: deleting a
 * Coupon a Customer had purchased used to cascade-delete the Customer
 * entity itself (CascadeType.REMOVE on the owning @ManyToMany), and the
 * expired-coupon cron used a bulk delete that bypassed cascades entirely
 * and hit the customer_coupon foreign key.
 */
@SpringBootTest
@Transactional
class CouponCascadeRegressionTest {

    @Autowired
    private CompanyProjectService companyService;
    @Autowired
    private CustomerProjectService customerService;
    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private CouponRepository couponRepository;

    private Company saveCompany() {
        Company company = Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("zara+" + UUID.randomUUID() + "@example.com")
                .password("hashed-or-not-irrelevant-here")
                .build();
        return companyRepository.save(company);
    }

    private Customer saveCustomer() {
        // Builders don't initialize collection fields (unlike Hibernate's own
        // hydration), so seed an empty set explicitly - otherwise this stays
        // null even after save() and NPEs the first time the service reads it.
        Customer customer = Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("customer+" + UUID.randomUUID() + "@example.com")
                .password("hashed-or-not-irrelevant-here")
                .PurchasedCoupons(new HashSet<>())
                .build();
        return customerRepository.save(customer);
    }

    private Coupon saveCoupon(Company company, LocalDate startDate, LocalDate endDate) {
        Coupon coupon = Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(startDate)
                .endDate(endDate)
                .amount(10)
                .description("Test coupon")
                .price(BigDecimal.valueOf(19.99))
                .company(company)
                .customers(new HashSet<>())
                .build();
        return couponRepository.save(coupon);
    }

    @Test
    void deletingAPurchasedCoupon_doesNotDeleteTheCustomerWhoPurchasedIt() {
        Company company = saveCompany();
        Customer customer = saveCustomer();
        Coupon coupon = saveCoupon(company, LocalDate.now().minusDays(1), LocalDate.now().plusMonths(1));

        // Purchase through the real service, exactly like the API does.
        customerService.purchaseCoupon(customer.getUuid(), coupon.getUuid());

        // Sanity check the purchase actually linked the two rows.
        assertThat(couponRepository.findByUuid(coupon.getUuid()).orElseThrow().getCustomers())
                .extracting(Customer::getUuid)
                .containsExactly(customer.getUuid());

        companyService.deleteCoupon(company.getUuid(), coupon.getUuid());

        assertThat(couponRepository.findByUuid(coupon.getUuid())).isEmpty();
        assertThat(customerRepository.findByUuid(customer.getUuid()))
                .as("the customer who purchased the coupon must survive coupon deletion")
                .isPresent();
    }

    @Test
    void expiredCouponCronCleanup_doesNotFailOnPurchasedCoupons() {
        Company company = saveCompany();
        Customer customer = saveCustomer();
        Coupon expired = saveCoupon(company, LocalDate.now().minusMonths(2), LocalDate.now().minusDays(1));
        Coupon stillValid = saveCoupon(company, LocalDate.now().minusDays(1), LocalDate.now().plusMonths(1));

        customerService.purchaseCoupon(customer.getUuid(), expired.getUuid());

        assertThatCode(() -> {
            couponRepository.deletePurchaseLinksForExpiredCoupons(LocalDate.now());
            couponRepository.deleteExpiredCoupons(LocalDate.now());
        }).doesNotThrowAnyException();

        assertThat(couponRepository.findByUuid(expired.getUuid())).isEmpty();
        assertThat(couponRepository.findByUuid(stillValid.getUuid())).isPresent();
        assertThat(customerRepository.findByUuid(customer.getUuid())).isPresent();
    }
}
