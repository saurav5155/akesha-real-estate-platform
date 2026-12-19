package com.akesha.realestate.listingrequest.dto;

import com.akesha.realestate.property.entity.PropertyOfferType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ListingRequestCreate(
        @NotBlank @Size(max = 140) String ownerName,
        @NotBlank @Pattern(regexp = "[+0-9()\\- ]{7,20}") String mobileNumber,
        @NotNull @Positive Long categoryId,
        @NotNull PropertyOfferType offerType,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 240) String location,
        @DecimalMin("0.00") BigDecimal price,
        @Size(max = 10000) String description) {}
