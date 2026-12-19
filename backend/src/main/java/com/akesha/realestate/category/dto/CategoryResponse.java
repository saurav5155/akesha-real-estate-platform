package com.akesha.realestate.category.dto;

import com.akesha.realestate.category.entity.PropertyCategory;
import java.time.Instant;

public record CategoryResponse(Long id, String name, String slug, String description,
                               boolean active, long availablePropertyCount, Instant createdAt, Instant updatedAt) {
    public static CategoryResponse from(PropertyCategory value) {
        return new CategoryResponse(value.getId(), value.getName(), value.getSlug(), value.getDescription(),
                value.isActive(), 0, value.getCreatedAt(), value.getUpdatedAt());
    }

    public static CategoryResponse from(PropertyCategory value, long availablePropertyCount) {
        return new CategoryResponse(value.getId(), value.getName(), value.getSlug(), value.getDescription(),
                value.isActive(), availablePropertyCount, value.getCreatedAt(), value.getUpdatedAt());
    }
}
