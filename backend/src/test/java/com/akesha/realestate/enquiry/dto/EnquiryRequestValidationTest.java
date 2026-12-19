package com.akesha.realestate.enquiry.dto;

import com.akesha.realestate.enquiry.entity.EnquiryType;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EnquiryRequestValidationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void requiresPrivacyConsentBeforeAcceptingAnEnquiry() {
        var request = new EnquiryRequest(null, "A Buyer", "+91 95551 04018", EnquiryType.GENERAL,
                null, null, null, "Looking for a home", false);

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void acceptsEnquiryWithPrivacyConsent() {
        var request = new EnquiryRequest(null, "A Buyer", "+91 95551 04018", EnquiryType.GENERAL,
                null, "Patna", null, "Looking for a home", true);

        assertTrue(validator.validate(request).isEmpty());
    }
}
