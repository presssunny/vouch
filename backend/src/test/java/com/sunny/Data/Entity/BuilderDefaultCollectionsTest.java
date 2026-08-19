package com.sunny.Data.Entity;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Regression coverage for the null-collection footgun: entities built via
 * Lombok's @Builder without explicitly setting a collection field used to
 * get a null field instead of an empty one (Lombok builders don't honor
 * field initializers unless the field is also @Builder.Default), which
 * NPE'd the first time anything iterated it - discovered while writing the
 * Critical-tier regression tests, and now guarded directly.
 */
class BuilderDefaultCollectionsTest {

    @Test
    void companyBuiltWithoutCoupons_hasAnEmptySetNotNull() {
        Company company = Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("x@example.com")
                .password("irrelevant")
                .build();

        assertThat(company.getCoupons()).isNotNull().isEmpty();
    }

    @Test
    void couponBuiltWithoutCustomers_hasAnEmptySetNotNull() {
        Coupon coupon = Coupon.builder()
                .uuid(UUID.randomUUID())
                .category("Clothing")
                .title("50% Off")
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusMonths(1))
                .amount(5)
                .description("x")
                .price(BigDecimal.valueOf(9.99))
                .build();

        assertThat(coupon.getCustomers()).isNotNull().isEmpty();
    }

    @Test
    void customerBuiltWithoutPurchasedCoupons_hasAnEmptySetNotNull() {
        Customer customer = Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("x@example.com")
                .password("irrelevant")
                .build();

        assertThat(customer.getPurchasedCoupons()).isNotNull().isEmpty();
    }
}
