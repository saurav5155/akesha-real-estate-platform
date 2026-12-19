package com.akesha.realestate.listingrequest.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.listingrequest.dto.ListingRequestCreate;
import com.akesha.realestate.listingrequest.dto.ListingRequestDecision;
import com.akesha.realestate.listingrequest.entity.ListingRequest;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import com.akesha.realestate.listingrequest.repository.ListingRequestRepository;
import com.akesha.realestate.property.entity.PropertyOfferType;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ListingRequestServiceTest {
    @Mock ListingRequestRepository requests;
    @Mock PropertyCategoryRepository categories;
    @Mock PropertyRepository properties;
    @Mock PropertyCategory category;
    @Mock AdminActivityService activity;
    ListingRequestService service;

    @BeforeEach void setup() { service = new ListingRequestService(requests, categories, properties, activity); }

    @Test void submissionIsStoredAsPending() {
        when(categories.findById(1L)).thenReturn(Optional.of(category));
        when(category.isActive()).thenReturn(true);
        when(requests.save(any(ListingRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.submit(new ListingRequestCreate(" Owner ", "+919555123456", 1L,
                PropertyOfferType.LEASE, " Shop ", " Patna ", new BigDecimal("25000"), "Details"));

        assertEquals(ListingRequestStatus.PENDING, result.status());
        assertEquals(ListingRequestStatus.PENDING, result.status());
        ArgumentCaptor<ListingRequest> saved = ArgumentCaptor.forClass(ListingRequest.class);
        verify(requests).save(saved.capture());
        assertEquals(PropertyOfferType.LEASE, saved.getValue().getOfferType());
        assertEquals("Owner", saved.getValue().getOwnerName());
        verify(properties, never()).save(any());
    }

    @Test void approvalDoesNotCreateOrPublishProperty() {
        var request = new ListingRequest("Owner", "+919555123456", category, PropertyOfferType.RENT,
                "City Shop", "Patna", new BigDecimal("18000"), "Main road");
        when(requests.findById(9L)).thenReturn(Optional.of(request));
        when(category.isActive()).thenReturn(true);

        var result = service.decide(9L, new ListingRequestDecision(ListingRequestStatus.APPROVED, "Verified"));

        assertEquals(ListingRequestStatus.APPROVED, result.status());
        assertEquals("Verified", result.reviewNote());
        verify(properties, never()).save(any());
    }

    @Test void explicitConversionCreatesDraftPropertyWithRequestedOfferType() {
        var request = new ListingRequest("Owner", "+919555123456", category, PropertyOfferType.RENT,
                "City Shop", "Patna", new BigDecimal("18000"), "Main road");
        request.decide(ListingRequestStatus.APPROVED, "Verified", null);
        when(requests.findById(9L)).thenReturn(Optional.of(request));
        when(category.isActive()).thenReturn(true);
        when(properties.existsBySlug("city-shop")).thenReturn(false);
        when(properties.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.convert(9L);

        assertEquals(ListingRequestStatus.APPROVED, result.status());
        verify(properties).save(argThat(property -> property.getOfferType() == PropertyOfferType.RENT
                && property.getSlug().equals("city-shop")
                && property.getPublicationStatus() == PropertyPublicationStatus.DRAFT));
    }

    @Test void rejectedRequestDoesNotCreatePropertyAndCannotBeReviewedTwice() {
        var request = new ListingRequest("Owner", "+919555123456", category, PropertyOfferType.SALE,
                "Plot", "Patna", null, null);
        when(requests.findById(10L)).thenReturn(Optional.of(request));
        var rejected = service.decide(10L, new ListingRequestDecision(ListingRequestStatus.REJECTED, null));
        assertEquals(ListingRequestStatus.REJECTED, rejected.status());
        verify(properties, never()).save(any());
        assertThrows(com.akesha.realestate.common.exception.ConflictException.class,
                () -> service.decide(10L, new ListingRequestDecision(ListingRequestStatus.APPROVED, null)));
    }
}
