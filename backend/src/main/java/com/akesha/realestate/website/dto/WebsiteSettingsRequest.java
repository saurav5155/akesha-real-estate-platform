package com.akesha.realestate.website.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Map;

public record WebsiteSettingsRequest(@NotEmpty Map<@NotBlank @Size(max = 100) String,
        @NotNull @Size(max = 2000) String> settings) {}
