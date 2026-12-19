package com.akesha.realestate.customer.dto;

import com.akesha.realestate.customer.entity.Customer;
import java.time.Instant;
import java.util.List;

public record CustomerResponse(Long id, String name, String mobileNumber, String preferredLocation,
                               String notes, List<CustomerInterestResponse> interests,
                               Instant createdAt, Instant updatedAt) {
    public static CustomerResponse from(Customer value) {
        var interests = value.getInterests().stream()
                .map(item -> new CustomerInterestResponse(item.getCategory().getId(),
                        item.getCategory().getName(), item.getCategory().getSlug()))
                .toList();
        return new CustomerResponse(value.getId(), value.getName(), value.getMobileNumber(),
                value.getPreferredLocation(), value.getNotes(), interests,
                value.getCreatedAt(), value.getUpdatedAt());
    }
}
