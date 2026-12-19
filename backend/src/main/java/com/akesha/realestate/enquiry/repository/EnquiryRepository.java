package com.akesha.realestate.enquiry.repository;

import com.akesha.realestate.enquiry.entity.Enquiry;
import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    Page<Enquiry> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(EnquiryStatus status);
}
