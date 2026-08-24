package com.vouch.WebAPI.Controller.Advice;

import com.vouch.Service.Ex.CompanyException.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;

// No basePackageClasses: it used to name CompanyController, but
// basePackageClasses resolves to that class's *package*
// (com.vouch.WebAPI.Controller) - the same package every controller lives
// in - so it was never actually scoped to Company endpoints. It "worked"
// only because none of these exception types are thrown from anywhere
// else. Making that global scope explicit instead of implying a
// restriction that was never real.
@ControllerAdvice
@ResponseBody
public class CompanyAdvice {

    @ExceptionHandler(CouponAlreadyExistsException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail handleCouponAlreadyExistsException(CouponAlreadyExistsException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }

    // 404, not 409: this fires when the coupon exists but belongs to a
    // different company (see CompanyProjectServiceImpl.deleteCoupon /
    // updateCouponQuantity). Matching CouponNotFoundException's status
    // rather than using 403 is deliberate multi-tenant info-hiding - a
    // company probing coupon UUIDs that aren't theirs can't distinguish
    // "doesn't exist" from "exists, but isn't yours" from the response
    // alone. No test or frontend code branches on this previously being
    // 409 (checked before changing it).
    @ExceptionHandler(CouponNotBelongToCompanyException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail handleCouponNotBelongToCompanyException(CouponNotBelongToCompanyException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(CouponNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail handleCouponNotFoundException(CouponNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(InvalidCouponValueException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ProblemDetail handleInvalidCouponValueException(InvalidCouponValueException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(NoSuchCompanyException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ProblemDetail handleNoSuchCompanyException(NoSuchCompanyException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }
}
