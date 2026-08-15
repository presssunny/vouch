package com.sunny.Data.Repository;

import com.sunny.Data.Entity.Coupon;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long>, JpaSpecificationExecutor<Coupon> {
    Optional<Coupon> findByUuid(UUID couponUuid);

    @Query("select c from Coupon c join c.customers customer where customer.uuid = :customerUuid")
    Set<Coupon> findPurchasedCouponsByCustomer(@Param("customerUuid") UUID customerUuid);

    long countByCompany_Uuid(UUID companyUuid);

    // Remaining inventory, not units sold - the sum of `amount` on this
    // company's currently-live coupons. Purchased/expired stock isn't in
    // this number at all; see PurchaseRepository for units actually sold.
    // coalesce(...,0) so a company with zero coupons gets 0, not null.
    @Query("select coalesce(sum(c.amount), 0) from Coupon c where c.company.uuid = :companyUuid")
    long sumRemainingAmountByCompany(@Param("companyUuid") UUID companyUuid);

    // Bulk JPQL/HQL deletes bypass the persistence context entirely, so they
    // never cascade and never clean up @ManyToMany join-table rows the way
    // an entity-level repository.delete(...) does. Without this, deleting an
    // expired Coupon that a Customer purchased would leave its
    // customer_coupon rows behind and fail on the coupon table's foreign
    // key - see Scheduled.deleteExpiredCoupons(), which calls this first.
    @Transactional
    @Modifying
    @Query(value = "delete from customer_coupon where coupon_id in " +
            "(select id from coupon where end_date < :currentDate)", nativeQuery = true)
    void deletePurchaseLinksForExpiredCoupons(@Param("currentDate") LocalDate currentDate);

    @Transactional
    @Modifying
    @Query("delete from Coupon c where c.endDate < :currentDate")
    void deleteExpiredCoupons(LocalDate currentDate);

}
