package com.sunny.LogIn;

import jakarta.validation.constraints.NotBlank;

public record LoginCredentials(
        @NotBlank String email,
        @NotBlank String password,
        int type
) {
}
