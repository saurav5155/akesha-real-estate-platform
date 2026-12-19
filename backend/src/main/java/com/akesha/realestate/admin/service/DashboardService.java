package com.akesha.realestate.admin.service;

import com.akesha.realestate.admin.dto.DashboardSummaryResponse;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.customer.repository.CustomerRepository;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import com.akesha.realestate.enquiry.repository.EnquiryRepository;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import com.akesha.realestate.listingrequest.repository.ListingRequestRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final PropertyRepository properties;
    private final PropertyCategoryRepository categories;
    private final CustomerRepository customers;
    private final ListingRequestRepository listingRequests;
    private final EnquiryRepository enquiries;

    public DashboardService(PropertyRepository properties, PropertyCategoryRepository categories,
                            CustomerRepository customers, ListingRequestRepository listingRequests,
                            EnquiryRepository enquiries) {
        this.properties = properties;
        this.categories = categories;
        this.customers = customers;
        this.listingRequests = listingRequests;
        this.enquiries = enquiries;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse summary() {
        var recent = properties.findTop5ByOrderByUpdatedAtDesc().stream()
                .map(property -> new DashboardSummaryResponse.RecentProperty(property.getId(),
                        property.getTitle(), property.getSlug(), property.getUpdatedAt())).toList();
        return new DashboardSummaryResponse(properties.countByDemoFalse(), categories.count(),
                properties.countByDemoFalseAndFeaturedTrue(), customers.count(),
                listingRequests.countByStatus(ListingRequestStatus.PENDING), enquiries.countByStatus(EnquiryStatus.NEW),
                categories.countByActiveTrue(), properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.PUBLISHED),
                properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.DRAFT),
                properties.countByDemoFalseAndPublicationStatus(PropertyPublicationStatus.ARCHIVED), List.copyOf(recent));
    }
}
