package com.sunny.Data.Repository;

import com.sunny.Data.Entity.Coupon;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Filters for the public coupon catalog. All filter params are optional -
 * "not expired" is the one constraint that always applies, since expired
 * coupons are on their way to being hard-deleted by the cron anyway (see
 * CouponRepository/Scheduled) and shouldn't be browsable in the meantime.
 */
public final class CouponSpecifications {

    private CouponSpecifications() {
    }

    public static Specification<Coupon> catalogFilter(String category, String search,
                                                        BigDecimal minPrice, BigDecimal maxPrice) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.greaterThanOrEqualTo(root.get("endDate"), LocalDate.now()));

            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.toLowerCase()));
            }
            if (search != null && !search.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("title")), "%" + search.toLowerCase() + "%"));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
