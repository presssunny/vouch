package com.vouch.Config;

import com.vouch.Data.Entity.Admin;
import com.vouch.Data.Repository.AdminRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * There is no registration endpoint (admin or otherwise) yet, so this is
 * the only way to get the very first admin account into the system. Runs
 * once at startup: does nothing if an admin already exists, and does
 * nothing (with a log line explaining why) if the bootstrap env vars
 * aren't set. Safe to leave enabled indefinitely - it's a no-op the moment
 * adminRepository.count() > 0.
 */
@Slf4j
@Component
@ConditionalOnProperty(name = "app.security.bootstrap-admin", havingValue = "true", matchIfMissing = true)
public class AdminBootstrapRunner implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final String bootstrapEmail;
    private final String bootstrapName;
    private final String bootstrapPassword;

    public AdminBootstrapRunner(AdminRepository adminRepository,
                                 PasswordEncoder passwordEncoder,
                                 @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String bootstrapEmail,
                                 @Value("${ADMIN_BOOTSTRAP_NAME:Admin}") String bootstrapName,
                                 @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String bootstrapPassword) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.bootstrapEmail = bootstrapEmail;
        this.bootstrapName = bootstrapName;
        this.bootstrapPassword = bootstrapPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (adminRepository.count() > 0) {
            return;
        }
        if (bootstrapEmail.isBlank() || bootstrapPassword.isBlank()) {
            log.warn("No admin account exists yet. Set ADMIN_BOOTSTRAP_EMAIL and " +
                    "ADMIN_BOOTSTRAP_PASSWORD (once) to create the first one automatically on startup.");
            return;
        }

        Admin admin = Admin.builder()
                .uuid(UUID.randomUUID())
                .name(bootstrapName)
                .email(bootstrapEmail)
                .password(passwordEncoder.encode(bootstrapPassword))
                .build();
        adminRepository.save(admin);
        log.info("Bootstrapped the first admin account ({}).", bootstrapEmail);
    }
}
