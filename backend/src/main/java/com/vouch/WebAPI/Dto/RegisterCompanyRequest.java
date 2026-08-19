package com.vouch.WebAPI.Dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Request body to register a new company")
public record RegisterCompanyRequest(
        @NotBlank
        @Schema(example = "Zara")
        String name,

        @NotBlank
        @Email
        @Schema(example = "zara@example.com")
        String email,

        @NotBlank
        @Size(min = 8, message = "password must be at least 8 characters")
        String password
) {
}
