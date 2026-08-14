package com.sunny.Data.Repository;

import com.sunny.Data.Entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByCustomer_UuidOrderByPurchasedAtDesc(UUID customerUuid);

    List<Purchase> findByCompany_UuidOrderByPurchasedAtDesc(UUID companyUuid);
}
