package com.akesha.realestate.enquiry.dto;

import com.akesha.realestate.enquiry.entity.Enquiry;
import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import com.akesha.realestate.enquiry.entity.EnquiryType;
import java.time.Instant;

public record EnquiryResponse(Long id, Long propertyId, String propertyTitle, String contactName,
                              String mobileNumber, EnquiryType enquiryType,
                              Long preferredCategoryId, String preferredCategoryName,
                              String preferredLocation, String budget, boolean privacyConsent,
                              java.time.Instant privacyConsentedAt, String message,
                              String internalNotes, EnquiryStatus status, Instant createdAt) {
    public static EnquiryResponse from(Enquiry value) {
        return new EnquiryResponse(value.getId(), value.getProperty() == null ? null : value.getProperty().getId(),
                value.getProperty() == null ? null : value.getProperty().getTitle(), value.getContactName(),
                value.getMobileNumber(), value.getEnquiryType(),
                value.getPreferredCategory() == null ? null : value.getPreferredCategory().getId(),
                value.getPreferredCategory() == null ? null : value.getPreferredCategory().getName(),
                value.getPreferredLocation(), value.getBudget(), value.isPrivacyConsent(), value.getPrivacyConsentedAt(),
                value.getMessage(), value.getInternalNotes(), value.getStatus(),
                value.getCreatedAt());
    }
}
