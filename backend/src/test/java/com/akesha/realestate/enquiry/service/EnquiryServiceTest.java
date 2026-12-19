package com.akesha.realestate.enquiry.service;

import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.enquiry.dto.EnquiryRequest;
import com.akesha.realestate.enquiry.entity.Enquiry;
import com.akesha.realestate.enquiry.entity.EnquiryType;
import com.akesha.realestate.enquiry.entity.Enquiry;
import com.akesha.realestate.enquiry.repository.EnquiryRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import com.akesha.realestate.property.repository.PropertyRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnquiryServiceTest {
    @Mock EnquiryRepository enquiries;
    @Mock PropertyRepository properties;
    @Mock PropertyCategoryRepository categories;
    @Mock AdminActivityService activity;
    @InjectMocks EnquiryService service;

    @Test
    void storesConsentAndPropertyPreferencesWithEnquiry() {
        var category = new PropertyCategory("Residential", "residential", null);
        when(categories.findById(4L)).thenReturn(Optional.of(category));
        when(enquiries.save(any(Enquiry.class))).thenAnswer(invocation -> invocation.getArgument(0));

        service.create(new EnquiryRequest(null, "A Buyer", "+91 95551 04018", EnquiryType.GENERAL,
                4L, " Patna ", " Under ₹50 lakh ", "Looking for a home", true));

        var saved = ArgumentCaptor.forClass(Enquiry.class);
        verify(enquiries).save(saved.capture());
        assertEquals(category, saved.getValue().getPreferredCategory());
        assertEquals("Patna", saved.getValue().getPreferredLocation());
        assertEquals("Under ₹50 lakh", saved.getValue().getBudget());
        assertEquals(true, saved.getValue().isPrivacyConsent());
        assertNotNull(saved.getValue().getPrivacyConsentedAt());
    }

    @Test
    void savesAdminOnlyInternalNotes() {
        var enquiry = new Enquiry(null, null, "A Buyer", "+919555123456", EnquiryType.GENERAL,
                null, null, "Interested in a home", true, java.time.Instant.now());
        when(enquiries.findById(15L)).thenReturn(Optional.of(enquiry));

        var result = service.updateNotes(15L, "  Call after 5 PM  ");

        assertEquals("Call after 5 PM", result.internalNotes());
        assertEquals("Call after 5 PM", enquiry.getInternalNotes());
    }
}
