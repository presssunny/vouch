package com.sunny.Data.Entity;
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

    @Column(nullable = false)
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
