package com.vouch.WebAPI.Controller;

import com.vouch.Security.JwtService;
import com.vouch.Security.Role;
import com.vouch.Service.CompanyProjectService;
import com.vouch.Service.CustomerProjectService;
import com.vouch.WebAPI.Dto.CompanyDto;
import com.vouch.WebAPI.Dto.CustomerDto;
import com.vouch.WebAPI.Dto.LoginResponse;
import com.vouch.WebAPI.Dto.RegisterCompanyRequest;
import com.vouch.WebAPI.Dto.RegisterCustomerRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

/**
 * Public account creation. Both endpoints log the new account straight in
 * (issuing a JWT immediately) rather than requiring a separate call to
 * /api/auth/login right after - one round trip instead of two.
 */
@Controller
@ResponseBody
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Registration API", description = "Public account creation for companies and customers")
public class RegistrationController {

    private final CompanyProjectService companyService;
    private final CustomerProjectService customerService;
    private final JwtService jwtService;

    @PostMapping("/companies/register")
    @Operation(summary = "Register a new company")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Company created"),
            @ApiResponse(responseCode = "409", description = "Email already in use"),
            @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public ResponseEntity<LoginResponse> registerCompany(@Valid @RequestBody RegisterCompanyRequest request) {
        CompanyDto created = companyService.register(request);
        String token = jwtService.generateToken(created.getUuid(), Role.COMPANY);
        return ResponseEntity.status(HttpStatus.CREATED).body(new LoginResponse(token, Role.COMPANY.name()));
    }

    @PostMapping("/customers/register")
    @Operation(summary = "Register a new customer")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Customer created"),
            @ApiResponse(responseCode = "409", description = "Email already in use"),
            @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public ResponseEntity<LoginResponse> registerCustomer(@Valid @RequestBody RegisterCustomerRequest request) {
        CustomerDto created = customerService.register(request);
        String token = jwtService.generateToken(created.getUuid(), Role.CUSTOMER);
        return ResponseEntity.status(HttpStatus.CREATED).body(new LoginResponse(token, Role.CUSTOMER.name()));
    }
}
