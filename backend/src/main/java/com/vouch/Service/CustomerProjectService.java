package com.vouch.Service;

import com.vouch.WebAPI.Dto.CouponDto;
import com.vouch.WebAPI.Dto.CustomerDto;
import com.vouch.WebAPI.Dto.RegisterCustomerRequest;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public interface CustomerProjectService {

    Set<CouponDto> getPurchasedCoupon(UUID customerUuid);
    Set<CouponDto> getUnPurchasedCoupon(UUID customerUuid);
    Set<CouponDto> getExpiringCoupons(UUID customerUuid);
    Optional<CouponDto> purchaseCoupon(UUID customerUuid,UUID couponUuid);
    CustomerDto register(RegisterCustomerRequest request);
}
