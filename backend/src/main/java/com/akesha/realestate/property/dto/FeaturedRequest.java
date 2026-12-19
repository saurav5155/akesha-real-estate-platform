package com.akesha.realestate.property.dto;

import jakarta.validation.constraints.NotNull;

public record FeaturedRequest(@NotNull Boolean featured) {}
