package com.sunny.WebAPI.Controller.Advice;

import com.sunny.Service.Ex.CustomerException.*;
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
}
