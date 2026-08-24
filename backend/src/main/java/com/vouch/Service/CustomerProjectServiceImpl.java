package com.vouch.Service;

import com.vouch.Data.Entity.Coupon;
import com.vouch.Data.Entity.Customer;
import com.vouch.Data.Entity.Purchase;
import com.vouch.Data.Repository.CouponRepository;
import com.vouch.Data.Repository.CustomerRepository;
import com.vouch.Data.Repository.PurchaseRepository;
import com.vouch.Mapper.ProjectMapper;
import com.vouch.Service.Ex.CustomerException.*;
import com.vouch.Service.Ex.RegistrationException.EmailAlreadyInUseException;
import com.vouch.WebAPI.Dto.CouponDto;
import com.vouch.WebAPI.Dto.CustomerDto;
import com.vouch.WebAPI.Dto.RegisterCustomerRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
// TODO: 03/08/2023 checkout the above
public class
CustomerProjectServiceImpl implements CustomerProjectService {
    private final CustomerRepository customerRepository;
    private final CouponRepository couponRepository;
    private final PurchaseRepository purchaseRepository;
    private final ProjectMapper mapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public Set<CouponDto> getPurchasedCoupon(UUID customerUuid) {
        Optional<Customer> customerOptional = customerRepository.findByUuid(customerUuid);

        if (customerOptional.isEmpty()) {
            throw new NoSuchCustomerException("Sorry, there is not such customer in the system");
        }

        // Empty is a valid, ordinary result (a customer with no purchases
        // yet) - not an error. Returning 200 [] here (rather than throwing)
        // is what lets a frontend render an empty state instead of having
        // to treat "no purchases" as an HTTP failure.
        Set<Coupon> purchasedCoupons = couponRepository.findPurchasedCouponsByCustomer(customerUuid);

        return purchasedCoupons.stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
    }

    @Override

    public Set<CouponDto> getUnPurchasedCoupon(UUID customerUuid) {
        Optional<Customer> customerOptional = customerRepository.findByUuid(customerUuid);

        if (customerOptional.isEmpty()) {
            throw new NoSuchCustomerException("Sorry, there is not such customer in the system");
        }

        // Same as above: "bought every coupon in the system" is a valid,
        // ordinary (if unlikely) result, not an error.
        Set<Coupon> purchasedCoupons = couponRepository.findPurchasedCouponsByCustomer(customerUuid);

        Set<Coupon> allCoupons =new HashSet<>(couponRepository.findAll());
        allCoupons.removeAll(purchasedCoupons);

        return allCoupons.stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
    }

    @Override
    public Set<CouponDto> getExpiringCoupons(UUID customerUuid) {
        Optional<Customer> customerOptional = customerRepository.findByUuid(customerUuid);

        if (customerOptional.isEmpty()) {
            throw new NoSuchCustomerException("Sorry, there is not such customer in the system");
        }

        Customer customer = customerOptional.get();

        LocalDate weekAhead =  LocalDate.now().plusWeeks(1);

        Set<Coupon> purchasedCoupons = customer.getPurchasedCoupons();

        Set<Coupon> expiringCoupons = purchasedCoupons.stream()
                .filter(coupon -> coupon.getEndDate().isBefore(weekAhead))
                .collect(Collectors.toSet());

        if (expiringCoupons.isEmpty()) {
            return Collections.emptySet();
        }

        return expiringCoupons.stream()
                .map(mapper::mapToDto)
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public Optional<CouponDto> purchaseCoupon(UUID customerUuid, UUID couponUuid) {
        Optional<Customer> customerOptional = customerRepository.findByUuid(customerUuid);
        Optional<Coupon> couponOptional = couponRepository.findByUuid(couponUuid);

        if (customerOptional.isEmpty()) {
            throw new NoSuchCustomerException("Sorry, there is not such customer in the system");
        }

        if (couponOptional.isEmpty()) {
            throw new NoSuchCouponException("Sorry, there is not such coupon in the system");
        }

        Customer customer = customerOptional.get();
        Coupon coupon = couponOptional.get();

        // Coupon.customers is the owning side of the relationship (see
        // Coupon.java) - only writes to that collection are persisted to the
        // customer_coupon join table. Customer.PurchasedCoupons is the
        // mappedBy/inverse side: mutating only that one is silently ignored
        // by Hibernate, which used to leave purchases unpersisted.
        Set<Customer> couponCustomers = coupon.getCustomers();
        if (couponCustomers.contains(customer)) {
            throw new TheCustomerHasAlreadyPurchasedThisCouponBeforeException(
                    "Sorry but the customer already buy this coupon before");
        }

        if (coupon.getAmount() <= 0) {
            throw new CouponOutOfStockException("Sorry, but the coupon is out of stock");
        }

        coupon.setAmount(coupon.getAmount() - 1);
        couponCustomers.add(customer);
        customer.getPurchasedCoupons().add(coupon);

        // Coupon.@Version means two purchases racing for the last unit(s)
        // can both reach this point having read the same pre-decrement
        // amount - flush() forces the pending UPDATE (and therefore its
        // optimistic-lock check) to run here, synchronously, inside this
        // try. Without the explicit flush, Hibernate defers that UPDATE to
        // transaction-commit time, which happens *after* this method has
        // already returned to its @Transactional proxy - by then there's
        // no local catch left to turn the resulting
        // OptimisticLockingFailureException into a clean 409 instead of
        // it falling through to Spring Boot's default error handling (see
        // CouponPurchaseConflictException's Javadoc, and CustomerAdvice,
        // for what that fallthrough used to produce).
        try {
            customerRepository.save(customer);
            couponRepository.save(coupon);
            couponRepository.flush();
        } catch (OptimisticLockingFailureException e) {
            throw new CouponPurchaseConflictException(
                    "Sorry, someone else just purchased this coupon. Please try again.");
        }

        // Permanent record, independent of the coupon's own lifecycle - see
        // Purchase's Javadoc for why customer_coupon alone isn't enough.
        Purchase purchase = Purchase.builder()
                .uuid(UUID.randomUUID())
                .customer(customer)
                .company(coupon.getCompany())
                .couponUuid(coupon.getUuid())
                .couponTitle(coupon.getTitle())
                .couponCategory(coupon.getCategory())
                .pricePaid(coupon.getPrice())
                .purchasedAt(LocalDateTime.now())
                .build();
        purchaseRepository.save(purchase);

        return Optional.of(mapper.mapToDto(coupon));

    }

    @Override
    @Transactional
    public CustomerDto register(RegisterCustomerRequest request) {
        if (customerRepository.findByEmail(request.email()).isPresent()) {
            throw new EmailAlreadyInUseException("A customer with this email is already registered.");
        }

        Customer customer = Customer.builder()
                .uuid(UUID.randomUUID())
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .build();

        // The check above is a fast path, not the guarantee - it has a
        // TOCTOU race window under two concurrent registrations for the
        // same email (both can read "not present" before either commits).
        // Customer.email's own unique constraint is the real guarantee;
        // flush() forces the INSERT (and therefore that constraint) to run
        // here, inside this try, instead of silently at some later point
        // in the transaction where this catch wouldn't be in scope.
        try {
            customerRepository.save(customer);
            customerRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new EmailAlreadyInUseException("A customer with this email is already registered.");
        }

        return mapper.mapToDto(customer);
    }
}
