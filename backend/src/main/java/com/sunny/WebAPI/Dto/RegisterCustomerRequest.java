package com.sunny.WebAPI.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Request body to register a new customer")
public record RegisterCustomerRequest(
        @NotBlank
        @Schema(example = "Sunny")
        String firstName,

        @NotBlank
        @Schema(example = "Press")
        String lastName,

        @NotBlank
        @Email
        @Schema(example = "sunny@example.com")
        String email,

        @NotBlank
        @Size(min = 8, message = "password must be at least 8 characters")
        String password
) {
}
