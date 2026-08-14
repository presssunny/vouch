package com.sunny.Security;

public enum Role {
    CUSTOMER,
    COMPANY,
    ADMIN;

    /**
     * Mirrors the legacy int discriminator still used by
     * {@code LoginCredentials.type} (0 = customer, 1 = company). Kept in one
     * place so future changes - an ADMIN login type, or replacing the int
     * with a proper enum/string on the request DTO - only touch this method.
     */
    public static Role fromLegacyType(int type) {
        return switch (type) {
            case 0 -> CUSTOMER;
            case 1 -> COMPANY;
            default -> throw new IllegalArgumentException("Invalid login type: " + type);
        };
    }
}
