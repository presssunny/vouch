package com.sunny.WebAPI.Controller;

import com.sunny.LogIn.AuthenticatedPrincipal;
import com.sunny.LogIn.LoginCredentials;
import com.sunny.Security.JwtService;
import com.sunny.Service.LoginService;
import com.sunny.WebAPI.Dto.LoginResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
@ResponseBody
@RequiredArgsConstructor
@RequestMapping("/api/auth")
@Tag(name = "Login API", description = "Operation related to login service")
public class LoginController {
    private final LoginService loginService;
    private final JwtService jwtService;

    @Operation(summary = "Login to the system")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Successful operation"),
            @ApiResponse(responseCode = "400", description = "Invalid login credentials or login type")
    })
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginCredentials credentials) {
        AuthenticatedPrincipal principal = loginService.authenticate(
                credentials.email(), credentials.password(), credentials.type());
        String token = jwtService.generateToken(principal.uuid(), principal.role());
        return ResponseEntity.ok(new LoginResponse(token, principal.role().name()));
    }
}
