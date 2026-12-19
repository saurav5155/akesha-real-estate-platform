package com.akesha.realestate.admin.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.customer.repository.CustomerRepository;
import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import com.akesha.realestate.enquiry.repository.EnquiryRepository;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import com.akesha.realestate.listingrequest.repository.ListingRequestRepository;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.property.repository.PropertyRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {
    @Mock PropertyRepository properties;
    @Mock PropertyCategoryRepository categories;
    @Mock CustomerRepository customers;
    @Mock ListingRequestRepository listingRequests;
    @Mock EnquiryRepository enquiries;
    @InjectMocks DashboardService service;

    @Test
    void summaryUsesLiveCountsAndExcludesDemoProperties() {
        when(properties.findTop5ByOrderByUpdatedAtDesc()).thenReturn(List.of());
        when(properties.countByDemoFalse()).thenReturn(12L);
        when(properties.countByDemoFalseAndFeaturedTrue()).thenReturn(3L);
        when(properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.PUBLISHED)).thenReturn(7L);
        when(properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.DRAFT)).thenReturn(4L);
        when(properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.ARCHIVED)).thenReturn(1L);
        when(categories.count()).thenReturn(6L);
        when(categories.countByActiveTrue()).thenReturn(5L);
        when(customers.count()).thenReturn(31L);
        when(listingRequests.countByStatus(ListingRequestStatus.PENDING)).thenReturn(2L);
        when(enquiries.countByStatus(EnquiryStatus.NEW)).thenReturn(8L);

        var result = service.summary();

        assertEquals(12L, result.totalProperties());
        assertEquals(3L, result.featuredProperties());
        assertEquals(5L, result.activeCategories());
        assertEquals(8L, result.newEnquiries());
        assertEquals(7L, result.publishedProperties());
        assertEquals(4L, result.draftProperties());
        assertEquals(1L, result.archivedProperties());
        assertEquals(2L, result.pendingListingRequests());
    }
}
