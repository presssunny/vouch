package com.vouch.Mapper;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.WebAPI.Dto.CompanyDto;
import com.vouch.WebAPI.Dto.CouponDto;
import com.vouch.WebAPI.Dto.CustomerDto;

public interface ProjectMapper {

    Company map(CompanyDto dto);
    CompanyDto mapToDto(Company entity);
    Coupon map(CouponDto dto);
    CouponDto mapToDto (Coupon entity);
    Customer map(CustomerDto dto);
    CustomerDto mapToDto(Customer entity);
}
