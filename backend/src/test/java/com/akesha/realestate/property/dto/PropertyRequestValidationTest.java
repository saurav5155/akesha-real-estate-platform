package com.akesha.realestate.property.dto;

import com.akesha.realestate.property.entity.PropertyOfferType;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PropertyRequestValidationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void requiresAreaAndUnitToBeSubmittedTogether() {
        var request = new PropertyRequest(1L, "A home", "a-home", "Patna", null, "INR",
                null, null, PropertyOfferType.SALE, 2, 1, new BigDecimal("1200"), null);

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void acceptsMatchingOptionalPropertyAreaDetails() {
        var request = new PropertyRequest(1L, "A home", "a-home", "Patna", null, "INR",
                null, null, PropertyOfferType.SALE, 2, 1, new BigDecimal("1200"), "SQFT");

        assertTrue(validator.validate(request).isEmpty());
    }
}
