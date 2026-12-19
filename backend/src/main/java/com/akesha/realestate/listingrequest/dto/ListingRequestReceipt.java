package com.akesha.realestate.listingrequest.dto;

import com.akesha.realestate.listingrequest.entity.ListingRequest;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import java.time.Instant;

public record ListingRequestReceipt(Long id, ListingRequestStatus status, Instant createdAt) {
    public static ListingRequestReceipt from(ListingRequest request) {
        return new ListingRequestReceipt(request.getId(), request.getStatus(), request.getCreatedAt());
    }
}
