package com.sunny.WebAPI.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
@Schema(description = "System-wide totals for the admin dashboard")
public class AdminStatsDto {

    @Schema(example = "4")
    private long totalCompanies;

    @Schema(example = "27")
    private long totalCustomers;

    @Schema(description = "Coupons that exist right now (expired ones are hard-deleted by " +
            "the cleanup job, so this is not a lifetime count)", example = "19")
    private long totalCoupons;

    @Schema(description = "Lifetime count of Purchase records, unaffected by coupon deletion/expiry",
            example = "203")
    private long totalPurchases;
}
