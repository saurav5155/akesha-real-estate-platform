package com.akesha.realestate.customer.repository;

import com.akesha.realestate.customer.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Page<Customer> findByNameContainingIgnoreCaseOrMobileNumberContaining(String name, String mobile, Pageable pageable);
    Page<Customer> findDistinctByInterestsCategoryId(Long categoryId, Pageable pageable);
}
