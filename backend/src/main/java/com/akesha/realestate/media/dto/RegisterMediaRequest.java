package com.akesha.realestate.media.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record RegisterMediaRequest(
        @NotBlank String fileId,
        @PositiveOrZero int displayOrder,
        boolean primary) {}
