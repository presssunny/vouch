package com.sunny.Security;

public enum Role {
    CUSTOMER,
    COMPANY,
    ADMIN;

    /**
     * Mirrors the legacy int discriminator still used by
     * {@code LoginCredentials.type} (0 = customer, 1 = company, 2 = admin).
     * Kept in one place so future changes - replacing the int with a proper
     * enum/string on the request DTO - only touch this method.
     */
    public static Role fromLegacyType(int type) {
        return switch (type) {
            case 0 -> CUSTOMER;
            case 1 -> COMPANY;
            case 2 -> ADMIN;
            default -> throw new IllegalArgumentException("Invalid login type: " + type);
        };
    }
}
