package com.vouch.Service.Ex.CustomerException;

/**
 * Thrown when two purchases for the same coupon land close enough together
 * that Coupon's optimistic lock (@Version) catches one of them mid-commit -
 * see CustomerProjectServiceImpl.purchaseCoupon(). Distinct from
 * CouponOutOfStockException: that one means "you read amount &lt;= 0 up
 * front, don't even try." This one means "amount looked fine when you
 * read it, but someone else's purchase landed first" - the honest message
 * is "someone else just bought this, try again," not "out of stock" (the
 * retry might succeed if there was more than one unit left).
 */
public class CouponPurchaseConflictException extends RuntimeException {
    public CouponPurchaseConflictException(String message) {
        super(message);
    }
}
