package com.vouch.Service;

import com.vouch.WebAPI.Dto.CouponDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.UUID;

public interface CouponCatalogService {
    Page<CouponDto> browse(String category, String search, BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);

    CouponDto getByUuid(UUID uuid);
}
