package com.vouch.Service;

import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CouponSpecifications;
import com.vouch.Mapper.ProjectMapper;
import com.vouch.Service.Ex.CustomerException.NoSuchCouponException;
import com.vouch.WebAPI.Dto.CouponDto;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CouponCatalogServiceImpl implements CouponCatalogService {

    private final CouponRepository couponRepository;
    private final ProjectMapper mapper;

    @Override
    public Page<CouponDto> browse(String category, String search, BigDecimal minPrice, BigDecimal maxPrice,
                                   Pageable pageable) {
        Specification<Coupon> spec = CouponSpecifications.catalogFilter(category, search, minPrice, maxPrice);
        return couponRepository.findAll(spec, pageable).map(mapper::mapToDto);
    }

    @Override
    public CouponDto getByUuid(UUID uuid) {
        Coupon coupon = couponRepository.findByUuid(uuid)
                .filter(c -> !c.getEndDate().isBefore(LocalDate.now()))
                .orElseThrow(() -> new NoSuchCouponException("Sorry, there is not such coupon in the system"));
        return mapper.mapToDto(coupon);
    }
}
