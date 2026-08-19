package com.vouch.Service;

import com.vouch.Config.LegacyPasswordMigrationRunner;
import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.AdminRepository;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.LogIn.AuthenticatedPrincipal;
import com.vouch.Security.Role;
import com.vouch.Service.Ex.LoginException.InvalidLoginException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.UUID;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class PasswordSecurityTest {

    private static final Pattern BCRYPT_PATTERN = Pattern.compile("^\\$2[aby]\\$.*");

    @Autowired
    private CompanyRepository companyRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private AdminRepository adminRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void loginService_acceptsCorrectPasswordAgainstAStoredBCryptHash_andRejectsAWrongOne() {
        String rawPassword = "correct-horse-battery-staple";
        Customer customer = Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName("Sunny")
                .lastName("Press")
                .email("login-test+" + UUID.randomUUID() + "@example.com")
                .password(passwordEncoder.encode(rawPassword))
                .PurchasedCoupons(new HashSet<>())
                .build();
        customerRepository.save(customer);

        LoginServiceImpl loginService = new LoginServiceImpl(
                customerRepository, companyRepository, adminRepository, passwordEncoder);

        AuthenticatedPrincipal principal = loginService.authenticate(customer.getEmail(), rawPassword, 0);
        assertThat(principal.uuid()).isEqualTo(customer.getUuid());
        assertThat(principal.role()).isEqualTo(Role.CUSTOMER);

        assertThatThrownBy(() -> loginService.authenticate(customer.getEmail(), "wrong-password", 0))
                .isInstanceOf(InvalidLoginException.class);
    }

    @Test
    void migrationRunner_rehashesPlaintextPasswords_andIsIdempotent() {
        String rawPassword = "still-plaintext-for-now";
        Company company = Company.builder()
                .uuid(UUID.randomUUID())
                .name("Zara")
                .email("migrate-test+" + UUID.randomUUID() + "@example.com")
                .password(rawPassword) // simulates a pre-migration row
                .build();
        companyRepository.save(company);

        LegacyPasswordMigrationRunner runner =
                new LegacyPasswordMigrationRunner(companyRepository, customerRepository, passwordEncoder);
        runner.run();

        Company migrated = companyRepository.findByUuid(company.getUuid()).orElseThrow();
        assertThat(BCRYPT_PATTERN.matcher(migrated.getPassword()).matches())
                .as("password should now look like a BCrypt hash")
                .isTrue();
        assertThat(passwordEncoder.matches(rawPassword, migrated.getPassword())).isTrue();

        String hashAfterFirstRun = migrated.getPassword();
        runner.run(); // must not double-hash an already-migrated row
        Company migratedAgain = companyRepository.findByUuid(company.getUuid()).orElseThrow();
        assertThat(migratedAgain.getPassword()).isEqualTo(hashAfterFirstRun);
    }
}
