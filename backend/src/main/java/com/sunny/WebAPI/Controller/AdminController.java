package com.sunny.WebAPI.Controller;

import com.sunny.Data.Repository.CompanyRepository;
import com.sunny.Data.Repository.CouponRepository;
import com.sunny.Data.Repository.CustomerRepository;
import com.sunny.Data.Repository.PurchaseRepository;
import com.sunny.Mapper.ProjectMapper;
import com.sunny.WebAPI.Dto.AdminStatsDto;
import com.sunny.WebAPI.Dto.CompanyDto;
import com.sunny.WebAPI.Dto.CustomerDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Set;
import java.util.stream.Collectors;

/**
 * Deliberately minimal for now: enough to prove the ADMIN role and
 * /api/admin/** authorization actually work end to end (see SecurityConfig
 * and AdminAccessControlTest), list every company/customer, and give a
 * read-only system-wide count via /stats. Company/customer management
 * actions (suspend, delete, etc.) and coupon-activity views are still
 * tracked separately - they need product decisions (what does "suspend a
 * company" mean without a status field on Company, etc.) beyond what a
 * read-only stats endpoint should decide on its own.
 */
@Controller
@ResponseBody
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin API", description = "Operations available to system administrators")
public class AdminController {

    private final CompanyRepository companyRepository;
    private final CustomerRepository customerRepository;
    private final CouponRepository couponRepository;
    private final PurchaseRepository purchaseRepository;
    private final ProjectMapper mapper;

    @GetMapping("/companies")
    @Operation(summary = "List every company in the system")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<Set<CompanyDto>> listCompanies() {
        Set<CompanyDto> companies = companyRepository.findAll().stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
        return ResponseEntity.ok(companies);
    }

    @GetMapping("/customers")
    @Operation(summary = "List every customer in the system")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<Set<CustomerDto>> listCustomers() {
        Set<CustomerDto> customers = customerRepository.findAll().stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
        return ResponseEntity.ok(customers);
    }

    @GetMapping("/stats")
    @Operation(summary = "System-wide totals for the admin dashboard")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<AdminStatsDto> getStats() {
        AdminStatsDto stats = AdminStatsDto.builder()
                .totalCompanies(companyRepository.count())
                .totalCustomers(customerRepository.count())
                .totalCoupons(couponRepository.count())
                .totalPurchases(purchaseRepository.count())
                .build();
        return ResponseEntity.ok(stats);
    }
}
