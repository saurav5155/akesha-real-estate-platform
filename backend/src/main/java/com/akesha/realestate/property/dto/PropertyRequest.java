package com.akesha.realestate.property.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import com.akesha.realestate.property.entity.PropertyOfferType;
import java.math.BigDecimal;

public record PropertyRequest(
        @NotNull @Positive Long categoryId,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 200) @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*") String slug,
        @NotBlank @Size(max = 240) String location,
        @DecimalMin(value = "0.00") BigDecimal price,
        @Pattern(regexp = "[A-Z]{3}") String currency,
        @Size(max = 500) String shortDescription,
        @Size(max = 10000) String description,
        @NotNull PropertyOfferType offerType,
        @Min(0) Integer bedrooms,
        @Min(0) Integer bathrooms,
        @DecimalMin(value = "0.01") BigDecimal area,
        @Pattern(regexp = "SQFT|SQM|ACRE|HECTARE") String areaUnit) {
    @AssertTrue(message = "Area and area unit must be provided together")
    public boolean isAreaDetailsValid() { return (area == null) == (areaUnit == null); }
}
