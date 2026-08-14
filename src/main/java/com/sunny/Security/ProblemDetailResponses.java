package com.sunny.Security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;

import java.io.IOException;

/**
 * Shared by RestAuthenticationEntryPoint and RestAccessDeniedHandler so a
 * 401/403 coming out of the security filter chain has the same
 * ProblemDetail JSON shape as every other error response (the ones
 * @ControllerAdvice classes produce from inside a controller).
 */
final class ProblemDetailResponses {
    private ProblemDetailResponses() {
    }

    static void write(HttpServletResponse response, HttpStatus status, ProblemDetail body,
                       ObjectMapper objectMapper) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), body);
    }
}
