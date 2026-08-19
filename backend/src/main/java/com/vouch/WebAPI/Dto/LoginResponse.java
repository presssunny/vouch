package com.vouch.WebAPI.Dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Response returned on a successful login")
public record LoginResponse(
        @Schema(description = "JWT to send as 'Authorization: Bearer <token>' on subsequent requests")
        String token,
        @Schema(description = "The authenticated principal's role", example = "CUSTOMER")
        String role
) {
}
