package com.akesha.realestate.enquiry.dto;

import com.akesha.realestate.enquiry.entity.EnquiryType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record EnquiryRequest(
        @Positive Long propertyId,
        @NotBlank @Size(max = 140) String contactName,
        @NotBlank @Pattern(regexp = "[+0-9()\\- ]{7,20}") String mobileNumber,
        @NotNull EnquiryType enquiryType,
        @Positive Long preferredCategoryId,
        @Size(max = 240) String preferredLocation,
        @Size(max = 100) String budget,
        @Size(max = 5000) String message,
        @AssertTrue boolean privacyConsent) {}
