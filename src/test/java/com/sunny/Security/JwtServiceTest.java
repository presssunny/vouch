package com.sunny.Security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Standalone round-trip test, deliberately not a @SpringBootTest: this is
 * what actually exercises jjwt-impl/jjwt-jackson at runtime (compiling
 * against jjwt-api alone proves nothing - the runtime-scoped artifacts are
 * what can be missing or version-mismatched and only fail at execution).
 */
class JwtServiceTest {

    private static final String SECRET = "unit-test-signing-key-at-least-32-characters-long";

    @Test
    void generateThenParse_roundTripsTheSubjectAndRole() {
        JwtService jwtService = new JwtService(SECRET, 60);
        UUID uuid = UUID.randomUUID();

        String token = jwtService.generateToken(uuid, Role.COMPANY);
        JwtService.ParsedToken parsed = jwtService.parse(token);

        assertThat(parsed.uuid()).isEqualTo(uuid);
        assertThat(parsed.role()).isEqualTo(Role.COMPANY);
    }

    @Test
    void parse_rejectsATokenSignedWithADifferentKey() {
        JwtService signer = new JwtService(SECRET, 60);
        JwtService verifier = new JwtService("a-completely-different-32-plus-char-secret-key", 60);

        String token = signer.generateToken(UUID.randomUUID(), Role.CUSTOMER);

        assertThatThrownBy(() -> verifier.parse(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void parse_rejectsAnExpiredToken() {
        JwtService jwtService = new JwtService(SECRET, 0); // expires immediately
        String token = jwtService.generateToken(UUID.randomUUID(), Role.CUSTOMER);

        // Expiration is second-resolution; make sure we're past it.
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        assertThatThrownBy(() -> jwtService.parse(token)).isInstanceOf(ExpiredJwtException.class);
    }
}
