package com.akesha.realestate.customer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record CustomerRequest(
        @NotBlank @Size(max = 140) String name,
        @NotBlank @Pattern(regexp = "[+0-9()\\- ]{7,20}") String mobileNumber,
        @Size(max = 240) String preferredLocation,
        @Size(max = 5000) String notes,
        @NotEmpty Set<@NotNull @Positive Long> interestCategoryIds) {}
