package com.akesha.realestate.property.dto;

import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import jakarta.validation.constraints.NotNull;

public record PublicationStatusRequest(@NotNull PropertyPublicationStatus publicationStatus) {}
