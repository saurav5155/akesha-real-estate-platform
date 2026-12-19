package com.akesha.realestate.property.dto;

import com.akesha.realestate.property.entity.PropertyAvailability;
import jakarta.validation.constraints.NotNull;

public record AvailabilityRequest(@NotNull PropertyAvailability availabilityStatus) {}
