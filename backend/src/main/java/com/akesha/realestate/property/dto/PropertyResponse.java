package com.akesha.realestate.property.dto;

import com.akesha.realestate.category.dto.CategoryResponse;
import com.akesha.realestate.media.dto.PropertyImageResponse;
import com.akesha.realestate.media.dto.PropertyVideoResponse;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyOfferType;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record PropertyResponse(Long id, String title, String slug, CategoryResponse category,
                               String location, BigDecimal price, String currency,
                               String shortDescription, String description, boolean featured,
                               PropertyAvailability availabilityStatus, PropertyOfferType offerType,
                               PropertyPublicationStatus publicationStatus, boolean demo, Integer bedrooms, Integer bathrooms,
                               BigDecimal area, String areaUnit,
                               List<PropertyImageResponse> images, List<PropertyVideoResponse> videos,
                               Instant createdAt, Instant updatedAt) {
    public static PropertyResponse from(Property property, List<PropertyImageResponse> images,
                                        List<PropertyVideoResponse> videos) {
        return new PropertyResponse(property.getId(), property.getTitle(), property.getSlug(),
                CategoryResponse.from(property.getCategory()), property.getLocation(), property.getPrice(),
                property.getCurrency(), property.getShortDescription(), property.getDescription(),
                property.isFeatured(), property.getAvailabilityStatus(), property.getOfferType(), property.getPublicationStatus(), property.isDemo(),
                property.getBedrooms(), property.getBathrooms(), property.getArea(), property.getAreaUnit(), images, videos,
                property.getCreatedAt(), property.getUpdatedAt());
    }
}
