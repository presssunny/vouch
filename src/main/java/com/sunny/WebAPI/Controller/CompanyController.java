package com.sunny.WebAPI.Controller;

import com.sunny.Service.CompanyProjectService;
import com.sunny.WebAPI.Dto.CompanyStatsDto;
import com.sunny.WebAPI.Dto.CouponDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.Set;
import java.util.UUID;

/**
 * Identity comes from the JWT (see SecurityConfig: /api/companies/** is
 * restricted to ROLE_COMPANY) rather than a {token} path segment - that
 * both fixes the old token-in-the-URL leak (server/proxy logs, browser
 * history, Referer headers) and removes the need to pass it on every call.
 */
@Controller
@ResponseBody
@RequestMapping("/api/companies/me")
@RequiredArgsConstructor
@Validated
@Tag(name = "Company API", description = "Operation related to company service")
public class CompanyController {

    private final CompanyProjectService companyService;

    @PostMapping("/coupons")
    @Operation(summary = "Create a new coupon for the authenticated company")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Coupon created successfully"),
            @ApiResponse(responseCode = "404", description = "Company not found"),
            @ApiResponse(responseCode = "400", description = "Bad request")
    })
    public ResponseEntity<CouponDto> createCoupon(Authentication authentication,
                                                   @Valid @RequestBody CouponDto couponDto) {

        CouponDto createdCoupon = companyService.createCoupon(uuidOf(authentication), couponDto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{uuid}")
                .buildAndExpand(couponDto.getUuid())
                .toUri();

        return ResponseEntity
                .created(location)
                .body(createdCoupon);
    }

    @DeleteMapping("/coupons/{couponDtoUuid}")
    @Operation(summary = "Delete one of the authenticated company's coupons")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Coupon deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Coupon not found")
    })
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCoupon(Authentication authentication,
                              @PathVariable UUID couponDtoUuid) {
        companyService.deleteCoupon(uuidOf(authentication), couponDtoUuid);
    }

    @PutMapping("/coupons/{couponDtoUuid}/amount")
    @Operation(summary = "Update the remaining quantity of one of the authenticated company's coupons")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Coupon quantity updated successfully"),
            @ApiResponse(responseCode = "404", description = "Coupon not found"),
            @ApiResponse(responseCode = "400", description = "Bad request")
    })
    public ResponseEntity<CouponDto> updateCouponQuantity(Authentication authentication,
                                                           @PathVariable UUID couponDtoUuid,
                                                           @RequestParam @Min(0) int quantity) {

        CouponDto updatedCoupon = companyService.updateCouponQuantity(uuidOf(authentication),
                couponDtoUuid,
                quantity);

        return ResponseEntity.ok(updatedCoupon);
    }

    @GetMapping("/coupons")
    @Operation(summary = "List all coupons belonging to the authenticated company")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Successful operation"),
            @ApiResponse(responseCode = "404", description = "Company not found")
    })
    public ResponseEntity<Set<CouponDto>> seeAllCoupon(Authentication authentication) {
        Set<CouponDto> allCoupons = companyService.seeAllCoupon(uuidOf(authentication));

        return ResponseEntity.ok(allCoupons);
    }

    @GetMapping("/stats")
    @Operation(summary = "Aggregate sales figures for the authenticated company's dashboard")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<CompanyStatsDto> getStats(Authentication authentication) {
        return ResponseEntity.ok(companyService.getStats(uuidOf(authentication)));
    }

    private UUID uuidOf(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}
