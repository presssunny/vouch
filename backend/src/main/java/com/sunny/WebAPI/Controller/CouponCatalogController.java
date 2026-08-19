package com.sunny.WebAPI.Controller;

import com.sunny.Service.CouponCatalogService;
import com.sunny.WebAPI.Dto.CouponDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Public marketplace browsing - no auth required. Previously the closest
 * thing to a catalog was GET /api/customers/me/unpurchased-coupons, which
 * needed a customer JWT and had no search/filter/pagination at all; there
 * was also no way to fetch a single coupon by id without one. Anonymous
 * visitors (and a login/signup page that wants to show a preview of what's
 * on offer) had nothing to call.
 */
@Controller
@ResponseBody
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
@Tag(name = "Coupon Catalog API", description = "Public browsing of active coupons")
public class CouponCatalogController {

    private final CouponCatalogService catalogService;

    @GetMapping
    @Operation(summary = "Browse active (not yet expired) coupons, with optional filters and pagination")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    public ResponseEntity<Page<CouponDto>> browse(
            @Parameter(description = "Exact category match, case-insensitive")
            @RequestParam(required = false) String category,
            @Parameter(description = "Case-insensitive substring match on the title")
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @PageableDefault(size = 20, sort = "endDate") Pageable pageable) {
        return ResponseEntity.ok(catalogService.browse(category, search, minPrice, maxPrice, pageable));
    }

    @GetMapping("/{uuid}")
    @Operation(summary = "Get a single active coupon by id")
    @ApiResponse(responseCode = "200", description = "Successful operation")
    @ApiResponse(responseCode = "404", description = "Coupon not found or expired")
    public ResponseEntity<CouponDto> getByUuid(@PathVariable UUID uuid) {
        return ResponseEntity.ok(catalogService.getByUuid(uuid));
    }
}
