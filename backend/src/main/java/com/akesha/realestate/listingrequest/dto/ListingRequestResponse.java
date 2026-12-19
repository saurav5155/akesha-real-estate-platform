package com.akesha.realestate.listingrequest.dto;

import com.akesha.realestate.category.dto.CategoryResponse;
import com.akesha.realestate.listingrequest.entity.ListingRequest;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import com.akesha.realestate.property.entity.PropertyOfferType;
import java.math.BigDecimal;
import java.time.Instant;

public record ListingRequestResponse(Long id, String ownerName, String mobileNumber, CategoryResponse category,
        PropertyOfferType offerType, String title, String location, BigDecimal price, String description,
        ListingRequestStatus status, String reviewNote, Long createdPropertyId, Instant createdAt) {
    public static ListingRequestResponse from(ListingRequest request) {
        return new ListingRequestResponse(request.getId(), request.getOwnerName(), request.getMobileNumber(),
                CategoryResponse.from(request.getCategory()), request.getOfferType(), request.getTitle(), request.getLocation(),
                request.getPrice(), request.getDescription(), request.getStatus(), request.getReviewNote(),
                request.getCreatedProperty() == null ? null : request.getCreatedProperty().getId(), request.getCreatedAt());
    }
}
