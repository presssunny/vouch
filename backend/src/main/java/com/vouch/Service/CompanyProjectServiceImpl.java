package com.vouch.Service;

import com.vouch.Data.Entity.Company;
import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Repository.CompanyRepository;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.PurchaseRepository;
import com.vouch.Mapper.ProjectMapper;
import com.vouch.Service.Ex.CompanyException.*;
import com.vouch.Service.Ex.RegistrationException.EmailAlreadyInUseException;
import com.vouch.WebAPI.Dto.CompanyDto;
import com.vouch.WebAPI.Dto.CompanyStatsDto;
import com.vouch.WebAPI.Dto.CouponDto;
import com.vouch.WebAPI.Dto.RegisterCompanyRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyProjectServiceImpl implements CompanyProjectService {
    private final CompanyRepository companyRepository;
    private final CouponRepository couponRepository;
    private final PurchaseRepository purchaseRepository;
    private final ProjectMapper mapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public CouponDto createCoupon(UUID uuid, CouponDto couponDto) {
        Optional<Coupon> existingCouponOpt = couponRepository.findByUuid(couponDto.getUuid());

        if (existingCouponOpt.isPresent()) {
            throw new CouponAlreadyExistsException("Coupon already exists in the system.");
        }

        if (couponDto.getAmount() < 0) {
            throw new InvalidCouponValueException("Coupon amount must be non-negative.");
        }

        Coupon coupon = mapper.map(couponDto);

        Company company = companyRepository.findByUuid(uuid).orElseThrow(
                () -> new NoSuchCompanyException("Sorry, there is no such company in the system.")
        );

        coupon.setCompany(company);
        couponRepository.save(coupon);

        return mapper.mapToDto(coupon);
    }

    @Override
    @Transactional
    public void deleteCoupon(UUID uuid, UUID couponDtoUuid) {
        Company company = companyRepository.findByUuid(uuid)
                .orElseThrow(() -> new NoSuchCompanyException("Sorry, there is no such company in the system."));

        Coupon coupon = couponRepository.findByUuid(couponDtoUuid)
                .orElseThrow(() -> new CouponNotFoundException("Coupon not found with UUID: " + couponDtoUuid));

        if (!coupon.getCompany().getId().equals(company.getId())) {
            throw new CouponNotBelongToCompanyException("Coupon does not belong to the company.");
        }
        // Coupon.customers is the owning side of the link table - clearing
        // it here (rather than the inverse Customer.PurchasedCoupons side)
        // is what actually removes the customer_coupon rows. It does NOT
        // touch the Customer entities themselves, since the relationship no
        // longer cascades REMOVE.
        for (Customer customer : coupon.getCustomers()) {
            customer.getPurchasedCoupons().remove(coupon);
        }
        coupon.getCustomers().clear();
        couponRepository.delete(coupon);
    }

    @Override
    @Transactional
    public CouponDto updateCouponQuantity(UUID uuid, UUID couponDtoUuid, int quantity) {
        Coupon coupon = couponRepository.findByUuid(couponDtoUuid)
                .orElseThrow(() -> new CouponNotFoundException("Coupon not found with UUID: " + couponDtoUuid));

        if (!coupon.getCompany().getUuid().equals(uuid)) {
            throw new CouponNotBelongToCompanyException("Coupon does not belong to the company.");
        }

        coupon.setAmount(quantity);

        return mapper.mapToDto(coupon);
    }

    @Override
    public Set<CouponDto> seeAllCoupon(UUID uuid) {
        Company company = companyRepository.findByUuid(uuid)
                .orElseThrow(() -> new NoSuchCompanyException("Sorry, there is no such company in the system."));

        return company.getCoupons().stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public CompanyDto register(RegisterCompanyRequest request) {
        if (companyRepository.findByEmail(request.email()).isPresent()) {
            throw new EmailAlreadyInUseException("A company with this email is already registered.");
        }

        Company company = Company.builder()
                .uuid(UUID.randomUUID())
                .name(request.name())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .build();

        // The check above is a fast path, not the guarantee - it has a
        // TOCTOU race window under two concurrent registrations for the
        // same email (both can read "not present" before either commits).
        // Company.email's own unique constraint is the real guarantee;
        // flush() forces the INSERT (and therefore that constraint) to run
        // here, inside this try, instead of silently at some later point
        // in the transaction where this catch wouldn't be in scope.
        try {
            companyRepository.save(company);
            companyRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new EmailAlreadyInUseException("A company with this email is already registered.");
        }

        return mapper.mapToDto(company);
    }

    @Override
    public CompanyStatsDto getStats(UUID uuid) {
        // No existence check against CompanyRepository here, unlike the
        // other methods: a company that's been authenticated (this method
        // only runs behind ROLE_COMPANY + its own JWT subject) but happens
        // to have zero coupons/purchases isn't an error state, it's just
        // all-zero stats - and every query below already coalesces to 0/0.00
        // for that case, so there's nothing to distinguish or throw on.
        long totalCoupons = couponRepository.countByCompany_Uuid(uuid);
        long remainingInventory = couponRepository.sumRemainingAmountByCompany(uuid);
        long unitsSold = purchaseRepository.countByCompany_Uuid(uuid);
        var revenue = purchaseRepository.sumRevenueByCompany(uuid);

        return CompanyStatsDto.builder()
                .totalCoupons(totalCoupons)
                .remainingInventory(remainingInventory)
                .unitsSold(unitsSold)
                .revenue(revenue)
                .build();
    }
}
