package com.vouch.WebAPI.Dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@EqualsAndHashCode(of = "uuid")
@Schema(description = "Data Transfer Object for Coupon")
public class CouponDto {

    @JsonProperty("id")
    @Schema(description = "Unique identifier of the Coupon",
            example = "25682f8g-56d5-480f-dg54-d25384f238df")
    private UUID uuid;
    @NotBlank
    @Schema(description = "The category of the coupon",
            example = "Clothing")
    private final String category;
    @NotBlank
    @Schema(description = "Title or name of the coupon",
            example = "50% Off Summer Sale")
    private final String title;
    @NotNull
    @Schema(description = "The starting date of the coupon",
            example = "02/06/2024")
    private final LocalDate startDate;
    @NotNull
    @FutureOrPresent(message = "endDate must not already be in the past")
    @Schema(description = "The starting date of the coupon",
            example = "02/06/2025")
    private final LocalDate endDate;
    @PositiveOrZero
    @Schema(description = "The amount of existing coupons",
            example = "150")
    private final int amount;
    @NotBlank
    @Schema(description = "Additional details or features of the coupon",
            example = "Valid for online purchases only. Cannot be combined with other offers.")
    private final String description;
    @NotNull
    @DecimalMin(value = "0.0", inclusive = false, message = "price must be greater than 0")
    @Schema(description = "The price of the coupon",
            example = "150.99")
    private final BigDecimal price;
    @Schema(description = "Image URL or path of the coupon",
            example = "https://example.com/coupon-image.jpg")
    private String image;

}
