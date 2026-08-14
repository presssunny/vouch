package com.sunny.Data.Entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.CharJdbcType;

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

    @OneToMany(mappedBy = "company", fetch = FetchType.LAZY)
    private Set<Coupon> coupons;

    @Version
    private Long version;
}
