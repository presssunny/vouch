package com.sunny.Data.Repository;

import com.sunny.Data.Entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByCustomer_UuidOrderByPurchasedAtDesc(UUID customerUuid);

    List<Purchase> findByCompany_UuidOrderByPurchasedAtDesc(UUID companyUuid);

    long countByCompany_Uuid(UUID companyUuid);

    // coalesce(...,0) - a company/system with zero purchases gets a real
    // BigDecimal zero back, not null, so callers never have to null-check
    // before doing money math on it.
    @Query("select coalesce(sum(p.pricePaid), 0) from Purchase p where p.company.uuid = :companyUuid")
    BigDecimal sumRevenueByCompany(@Param("companyUuid") UUID companyUuid);
}
