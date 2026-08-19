package com.vouch.Data.Entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.CharJdbcType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * A permanent, append-only record of a coupon purchase.
 * <p>
 * customer_coupon (see Coupon.customers) answers "does this customer
 * currently hold this coupon" and is what the purchase/browse endpoints
 * read from - it's fine for that, and unchanged here. It is NOT a
 * substitute for order history: the expired-coupon cron hard-deletes
 * Coupon rows (and their customer_coupon links) every minute, so anything
 * that only lived in that join table disappears the moment a coupon
 * expires. This entity is what "purchase history" and "sales stats"
 * actually need to be built on - it snapshots the coupon at purchase time
 * instead of holding a hard foreign key to it, so it survives the coupon
 * being deleted later.
 */
@Entity
@Table(name = "purchase")
@Getter
@Builder
@NoArgsConstructor(force = true)
@AllArgsConstructor
public class Purchase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, updatable = false)
    @JdbcType(CharJdbcType.class)
    private final UUID uuid;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false, updatable = false)
    private final Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false, updatable = false)
    private final Company company;

    // Snapshot of the coupon at purchase time, not a hard FK - see class
    // Javadoc for why. couponUuid is kept so it can still be correlated
    // back to a live Coupon row when one exists.
    @Column(name = "coupon_uuid", nullable = false, updatable = false)
    private final UUID couponUuid;

    @Column(name = "coupon_title", nullable = false, updatable = false)
    private final String couponTitle;

    @Column(name = "coupon_category", nullable = false, updatable = false)
    private final String couponCategory;

    @Column(name = "price_paid", nullable = false, updatable = false, precision = 10, scale = 2)
    private final BigDecimal pricePaid;

    @Column(name = "purchased_at", nullable = false, updatable = false)
    private final LocalDateTime purchasedAt;
}
