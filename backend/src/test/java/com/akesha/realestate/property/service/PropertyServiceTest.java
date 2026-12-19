package com.akesha.realestate.property.service;

import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.media.repository.PropertyImageRepository;
import com.akesha.realestate.media.repository.PropertyVideoRepository;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PropertyServiceTest {
    @Mock PropertyRepository properties;
    @Mock PropertyCategoryRepository categories;
    @Mock PropertyImageRepository images;
    @Mock PropertyVideoRepository videos;
    @Mock AdminActivityService activity;
    @InjectMocks PropertyService service;

    @Test
    void featuredPublicResultsExcludeDemoRecords() {
        when(properties.findAllByDemoFalseAndFeaturedTrueAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(
                any(PropertyAvailability.class), any(PropertyPublicationStatus.class), any(Pageable.class))).thenReturn(Page.empty());

        service.listFeatured(0, 6);

        verify(properties).findAllByDemoFalseAndFeaturedTrueAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(
                eq(PropertyAvailability.AVAILABLE), eq(PropertyPublicationStatus.PUBLISHED), org.mockito.ArgumentMatchers.argThat(pageable -> pageable.getPageSize() == 6));
    }
}
