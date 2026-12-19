package com.akesha.realestate.admin.dto;

import java.time.Instant;
import java.util.List;

public record DashboardSummaryResponse(long totalProperties, long totalCategories,
                                       long featuredProperties, long totalCustomers, long pendingListingRequests,
                                       long newEnquiries, long activeCategories, long publishedProperties,
                                       long draftProperties, long archivedProperties,
                                       List<RecentProperty> recentProperties) {
    public record RecentProperty(Long id, String title, String slug, Instant updatedAt) {}
}
