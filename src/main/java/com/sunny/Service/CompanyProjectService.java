package com.sunny.Service;

import com.sunny.WebAPI.Dto.CompanyDto;
import com.sunny.WebAPI.Dto.CompanyStatsDto;
import com.sunny.WebAPI.Dto.CouponDto;
import com.sunny.WebAPI.Dto.RegisterCompanyRequest;
import java.util.Set;
import java.util.UUID;

public interface CompanyProjectService {
    CouponDto createCoupon(UUID uuid, CouponDto couponDto);

    void deleteCoupon(UUID uuid, UUID couponDtoUuid);

    CouponDto updateCouponQuantity(UUID uuid, UUID couponDtoUuid, int quantity);

    Set<CouponDto> seeAllCoupon(UUID uuid);

    CompanyDto register(RegisterCompanyRequest request);

    CompanyStatsDto getStats(UUID uuid);

}