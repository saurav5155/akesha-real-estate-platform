package com.akesha.realestate.media.dto;

import jakarta.validation.constraints.PositiveOrZero;

public record UpdateMediaRequest(@PositiveOrZero int displayOrder, boolean primary) {}
