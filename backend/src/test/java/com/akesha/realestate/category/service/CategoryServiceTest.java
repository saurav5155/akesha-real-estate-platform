package com.akesha.realestate.category.service;

import com.akesha.realestate.category.dto.CategoryRequest;
import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.customer.repository.CustomerInterestRepository;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.admin.service.AdminActivityService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import java.util.List;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {
    @Mock PropertyCategoryRepository categories;
    @Mock PropertyRepository properties;
    @Mock CustomerInterestRepository interests;
    @Mock AdminActivityService activity;
    @InjectMocks CategoryService service;

    @Test
    void publicCategoriesIncludePublishedPropertyCounts() {
        var residential = new PropertyCategory("Residential", "residential", null);
        ReflectionTestUtils.setField(residential, "id", 1L);
        when(categories.findAllByActiveTrueOrderByNameAsc()).thenReturn(List.of(residential));
        when(properties.countByCategoryIdAndDemoFalseAndAvailabilityStatusAndPublicationStatus(1L, PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED)).thenReturn(2L);

        var result = service.listPublic();

        assertEquals(2L, result.getFirst().availablePropertyCount());
    }

    @Test
    void rejectsChangingCategoryToAnInactiveCategorySlug() {
        var current = new PropertyCategory("Office", "office", null);
        var existingInactive = new PropertyCategory("Old", "old-category", null, false);
        when(categories.findById(4L)).thenReturn(Optional.of(current));
        when(categories.existsBySlug("old-category")).thenReturn(true);

        assertThrows(ConflictException.class, () -> service.update(4L,
                new CategoryRequest("Office", "old-category", null, true)));
        assertEquals("office", current.getSlug());
    }

    @Test
    void refusesDeletingAUsedCategory() {
        var category = new PropertyCategory("Residential", "residential", null);
        when(categories.findById(1L)).thenReturn(Optional.of(category));
        when(properties.countByCategoryId(1L)).thenReturn(1L);

        assertThrows(ConflictException.class, () -> service.delete(1L));
        verify(categories, never()).delete(category);
    }
}
