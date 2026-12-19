package com.akesha.realestate.listingrequest.dto;

import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ListingRequestDecision(@NotNull ListingRequestStatus status, @Size(max = 1000) String reviewNote) {}
