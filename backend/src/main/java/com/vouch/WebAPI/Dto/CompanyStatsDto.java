package com.vouch.WebAPI.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@Schema(description = "Aggregate sales figures for the authenticated company's dashboard")
public class CompanyStatsDto {

    @Schema(description = "How many coupons this company currently has (any status)", example = "12")
    private long totalCoupons;

    @Schema(description = "Sum of Coupon.amount across all of this company's live coupons - " +
            "units still available to be purchased, not units sold", example = "340")
    private long remainingInventory;

    @Schema(description = "Total number of Purchase records for this company - a permanent " +
            "count that survives a coupon later being deleted or expiring", example = "58")
    private long unitsSold;

    @Schema(description = "Sum of Purchase.pricePaid for this company - revenue at the price " +
            "actually paid at purchase time, not today's list price", example = "1740.42")
    private BigDecimal revenue;
}
