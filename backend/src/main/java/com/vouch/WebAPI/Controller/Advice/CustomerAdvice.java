package com.vouch.WebAPI.Controller.Advice;

import com.vouch.Service.Ex.CustomerException.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;

// No basePackageClasses - see CompanyAdvice for why.
@ControllerAdvice
@ResponseBody
public class CustomerAdvice {

    @ExceptionHandler(NoSuchCustomerException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail handleNoSuchCustomerException(NoSuchCustomerException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(NoSuchCouponException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail handleNoSuchCouponException(NoSuchCouponException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    // No handlers for "customer has no purchases yet" / "customer already
    // bought every coupon" - those aren't errors, they're empty results.
    // CustomerProjectServiceImpl now returns 200 with an empty set instead
    // of throwing for either case.

    @ExceptionHandler(CouponOutOfStockException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail handleCouponOutOfStockException(CouponOutOfStockException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(TheCustomerHasAlreadyPurchasedThisCouponBeforeException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail handleTheCustomerHasAlreadyPurchasedThisCouponBeforeException(TheCustomerHasAlreadyPurchasedThisCouponBeforeException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    // Without this, an optimistic-lock conflict on a raced purchase had no
    // handler anywhere in the app, fell through to Spring Boot's default
    // error handling, and its internal forward to /error re-entered the
    // whole security filter chain as an anonymous request - which /error
    // isn't on the public-path allow-list for, so the *losing* customer's
    // perfectly valid request came back as a 401 instead of a 409. That
    // false 401 is exactly what the frontend's global unauthorized-listener
    // treats as "your session expired," logging out a customer who did
    // nothing wrong except lose a fair race for the last unit.
    @ExceptionHandler(CouponPurchaseConflictException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail handleCouponPurchaseConflictException(CouponPurchaseConflictException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }
}
