package com.sunny.Scheduled;

import com.sunny.Data.Repository.CouponRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class Scheduled {
    private final CouponRepository couponRepository;

    @Autowired
    public Scheduled(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    @Transactional
    @org.springframework.scheduling.annotation.Scheduled(cron = "0 * * * * *")
    public void deleteExpiredCoupons() {
        LocalDate today = LocalDate.now();
        // Must run first: a bulk delete of Coupon rows would otherwise hit
        // customer_coupon's foreign key for any expired coupon a customer
        // had purchased. See CouponRepository for why.
        couponRepository.deletePurchaseLinksForExpiredCoupons(today);
        couponRepository.deleteExpiredCoupons(today);
    }

}
