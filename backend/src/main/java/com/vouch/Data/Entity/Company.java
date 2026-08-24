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
public class Company {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, updatable = false)
    @JdbcType(CharJdbcType.class)
    public UUID uuid;

    @Column(nullable = false)
    public final String name;

    // unique = true is the actual guarantee against two accounts sharing an
    // email - the application-level "does this email already exist" check
    // in CompanyProjectServiceImpl.register() is a fast-path/better-error-
    // message optimization on top of this, not a substitute for it: two
    // concurrent registrations can both pass that check before either one
    // commits. This constraint is what stops the second one from ever
    // landing (see the DataIntegrityViolationException catch at the
    // insert site).
    @Column(nullable = false, unique = true)
    public final String email;

    // Not final: needs a setter so the BCrypt migration (and, later,
    // password-change) can update it in place.
    @Column(nullable = false)
    public String password;

    // @Builder.Default: without it, a Company built via the builder without
    // explicitly calling .coupons(...) - e.g. registration - would get a
    // null field instead of an empty collection, and NPE the first time
    // anything reads it (see Coupon Backend Audit, s.10/12).
    @OneToMany(mappedBy = "company", fetch = FetchType.LAZY)
    @Builder.Default
    private Set<Coupon> coupons = new HashSet<>();

    @Version
    private Long version;
}
