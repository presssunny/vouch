package com.sunny.WebAPI.Controller;

import com.sunny.Service.CustomerProjectService;
import com.sunny.WebAPI.Dto.CouponDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Identity comes from the JWT (see SecurityConfig: /api/customers/** is
 * restricted to ROLE_CUSTOMER) rather than a {token} path segment - see
 * CompanyController for why.
 */
@Controller
@ResponseBody
@RequestMapping("/api/customers/me")
@RequiredArgsConstructor
@Tag(name = "Customer API", description = "Operation related to customer service")
public class CustomerController {

    private final CustomerProjectService service;

    @Operation(summary = "Get all coupons purchased by the authenticated customer")
    @ApiResponse(responseCode = "200", description = "successful operation")
    @GetMapping("/purchased-coupons")
    public ResponseEntity<Set<CouponDto>> getAllPurchasedCoupons(Authentication authentication) {
        return ResponseEntity.ok(service.getPurchasedCoupon(uuidOf(authentication)));
    }

    @Operation(summary = "Get all coupons not yet purchased by the authenticated customer")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping("/unpurchased-coupons")
    public ResponseEntity<Set<CouponDto>> getAllUnPurchasedCoupons(Authentication authentication) {
        return ResponseEntity.ok(service.getUnPurchasedCoupon(uuidOf(authentication)));
    }

    @Operation(summary = "Get coupons purchased by the authenticated customer that expire within a week")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @GetMapping("/expiring-coupons")
    public ResponseEntity<Set<CouponDto>> getExpiringCoupons(Authentication authentication) {
        return ResponseEntity.ok(service.getExpiringCoupons(uuidOf(authentication)));
    }

    @Operation(summary = "Purchase a coupon as the authenticated customer")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Successful operation"),
            @ApiResponse(responseCode = "404", description = "Coupon not found")
    })
    @PostMapping("/coupons/{uuid}/purchase")
    public ResponseEntity<Optional<CouponDto>> purchasingCoupon(Authentication authentication,
                                                                  @PathVariable UUID uuid) {
        return ResponseEntity.ok(service.purchaseCoupon(uuidOf(authentication), uuid));
    }

    private UUID uuidOf(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}
