package com.sunny;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.scheduling.annotation.EnableScheduling;

// UserDetailsServiceAutoConfiguration excluded: auth is JWT-only (see
// com.sunny.Security), there's no AuthenticationManager/UserDetailsService
// in play, so the default in-memory user Spring Boot would otherwise
// generate (and log a random password for) is unused dead weight.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableScheduling
public class CouponProjectSunnySpringBoot3Application {

    public static void main(String[] args) {
        SpringApplication.run(CouponProjectSunnySpringBoot3Application.class, args);
    }
}
