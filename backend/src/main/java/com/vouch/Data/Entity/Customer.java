package com.vouch.Data.Entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.CharJdbcType;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor(force = true)
@AllArgsConstructor
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "customer_id")
    private Long id;

    @Column(unique = true, updatable = false)
    @JdbcType(CharJdbcType.class)
    private UUID uuid;

    @Column(nullable = false, name = "first_name")
    private final String firstName;

    @Column(nullable = false, name = "last_name")
    private final String lastName;

    // unique = true is the actual guarantee against two accounts sharing an
    // email - the application-level "does this email already exist" check
    // in CustomerProjectServiceImpl.register() is a fast-path/better-error-
    // message optimization on top of this, not a substitute for it: two
    // concurrent registrations can both pass that check before either one
    // commits. This constraint is what stops the second one from ever
    // landing (see the DataIntegrityViolationException catch at the
    // insert site).
    @Column(nullable = false, unique = true)
    private final String email;

    // Not final: needs a setter so the BCrypt migration (and, later,
    // password-change) can update it in place.
    @Column(nullable = false)
    private String password;

    // Inverse side of the mapping owned by Coupon.customers (see Coupon.java).
    // Previously this side declared its own @JoinTable over the same
    // physical customer_coupon table instead of mappedBy - Hibernate then
    // treated the two sides as independent unidirectional associations, so
    // clearing this collection never actually touched what Coupon.customers
    // held, and vice versa.
    @ManyToMany(mappedBy = "customers", fetch = FetchType.EAGER)
    @Builder.Default
    private Set<Coupon> PurchasedCoupons = new HashSet<>();
    @Version
    private Long version;
}
