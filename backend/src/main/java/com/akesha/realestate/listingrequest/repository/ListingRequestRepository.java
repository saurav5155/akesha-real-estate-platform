package com.akesha.realestate.listingrequest.repository;

import com.akesha.realestate.listingrequest.entity.ListingRequest;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ListingRequestRepository extends JpaRepository<ListingRequest, Long> {
    Page<ListingRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<ListingRequest> findAllByStatusOrderByCreatedAtDesc(ListingRequestStatus status, Pageable pageable);
    long countByStatus(ListingRequestStatus status);
}
