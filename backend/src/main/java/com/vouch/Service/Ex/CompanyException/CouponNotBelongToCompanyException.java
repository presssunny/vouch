package com.vouch.Service.Ex.CompanyException;

public class CouponNotBelongToCompanyException extends RuntimeException {
    public CouponNotBelongToCompanyException(String message) {
        super(message);
    }
}
