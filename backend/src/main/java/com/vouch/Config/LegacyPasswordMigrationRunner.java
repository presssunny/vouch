package com.vouch.Config;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CustomerRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.regex.Pattern;

/**
 * One-time startup migration: re-hashes any Company/Customer password that
 * isn't already a BCrypt hash. Needed because there is no registration
 * endpoint yet to create passwords the "right" way, and any pre-existing
 * rows (from before this change) still store plaintext.
 * <p>
 * Safe to leave running indefinitely - rows that already look like a BCrypt
 * hash are skipped, so this is a no-op once every row has been migrated
 * once. Disabled in tests (see src/test/resources/application.properties)
 * so it doesn't rehash intentionally-fake test passwords out from under a
 * test that's asserting against them.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.security.migrate-legacy-passwords", havingValue = "true", matchIfMissing = true)
public class LegacyPasswordMigrationRunner implements CommandLineRunner {

    // $2a$ / $2b$ / $2y$ cover every BCrypt variant Spring's
    // BCryptPasswordEncoder produces or accepts.
    private static final Pattern BCRYPT_PATTERN = Pattern.compile("^\\$2[aby]\\$.*");

    private final CompanyRepository companyRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        int companiesMigrated = migrateCompanies();
        int customersMigrated = migrateCustomers();

        if (companiesMigrated > 0 || customersMigrated > 0) {
            log.info("Migrated {} company and {} customer password(s) from plaintext to BCrypt.",
                    companiesMigrated, customersMigrated);
        }
    }

    private int migrateCompanies() {
        List<Company> companies = companyRepository.findAll();
        int migrated = 0;
        for (Company company : companies) {
            if (!isAlreadyHashed(company.getPassword())) {
                company.setPassword(passwordEncoder.encode(company.getPassword()));
                companyRepository.save(company);
                migrated++;
            }
        }
        return migrated;
    }

    private int migrateCustomers() {
        List<Customer> customers = customerRepository.findAll();
        int migrated = 0;
        for (Customer customer : customers) {
            if (!isAlreadyHashed(customer.getPassword())) {
                customer.setPassword(passwordEncoder.encode(customer.getPassword()));
                customerRepository.save(customer);
                migrated++;
            }
        }
        return migrated;
    }

    private boolean isAlreadyHashed(String password) {
        return password != null && BCRYPT_PATTERN.matcher(password).matches();
    }
}
