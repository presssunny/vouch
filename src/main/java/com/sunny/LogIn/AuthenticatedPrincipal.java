package com.sunny.LogIn;

import com.sunny.Security.Role;

import java.util.UUID;

/** The result of a successful login: who they are, and in what capacity. */
public record AuthenticatedPrincipal(UUID uuid, Role role) {
}
