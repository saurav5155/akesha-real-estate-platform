package com.akesha.realestate.customer.repository;

import com.akesha.realestate.customer.entity.CustomerInterest;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerInterestRepository extends JpaRepository<CustomerInterest, Long> {
    List<CustomerInterest> findAllByCustomerId(Long customerId);
    void deleteAllByCustomerId(Long customerId);
    long countByCategoryId(Long categoryId);
}
