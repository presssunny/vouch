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

    @ExceptionHandler(CouponNotBelongToCompanyException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ProblemDetail handleCouponNotBelongToCompanyException(CouponNotBelongToCompanyException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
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
