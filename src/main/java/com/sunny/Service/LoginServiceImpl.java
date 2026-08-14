package com.sunny.Service;

import com.sunny.Data.Entity.Admin;
import com.sunny.Data.Entity.Company;
import com.sunny.Data.Entity.Customer;
import com.sunny.Data.Repository.AdminRepository;
import com.sunny.Data.Repository.CompanyRepository;
import com.sunny.Data.Repository.CustomerRepository;
import com.sunny.LogIn.AuthenticatedPrincipal;
import com.sunny.Security.Role;
import com.sunny.Service.Ex.LoginException.InvalidLoginException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class LoginServiceImpl implements LoginService {
    private final CustomerRepository customerRepository;
    private final CompanyRepository companyRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public LoginServiceImpl(CustomerRepository customerRepository, CompanyRepository companyRepository,
                             AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.companyRepository = companyRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public AuthenticatedPrincipal authenticate(String email, String password, int type) {
        Role role = Role.fromLegacyType(type);
        return switch (role) {
            case CUSTOMER -> {
                Customer customer = customerRepository.findByEmail(email)
                        .orElseThrow(() -> new InvalidLoginException("Invalid login credentials"));
                verifyPassword(password, customer.getPassword());
                yield new AuthenticatedPrincipal(customer.getUuid(), Role.CUSTOMER);
            }
            case COMPANY -> {
                Company company = companyRepository.findByEmail(email)
                        .orElseThrow(() -> new InvalidLoginException("Invalid login credentials"));
                verifyPassword(password, company.getPassword());
                yield new AuthenticatedPrincipal(company.getUuid(), Role.COMPANY);
            }
            case ADMIN -> {
                Admin admin = adminRepository.findByEmail(email)
                        .orElseThrow(() -> new InvalidLoginException("Invalid login credentials"));
                verifyPassword(password, admin.getPassword());
                yield new AuthenticatedPrincipal(admin.getUuid(), Role.ADMIN);
            }
        };
    }

    private void verifyPassword(String rawPassword, String storedHash) {
        if (!passwordEncoder.matches(rawPassword, storedHash)) {
            throw new InvalidLoginException("Invalid login credentials");
        }
    }
}
