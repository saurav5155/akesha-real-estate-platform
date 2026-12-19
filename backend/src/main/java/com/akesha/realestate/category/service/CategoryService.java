package com.akesha.realestate.category.service;

import com.akesha.realestate.category.dto.CategoryRequest;
import com.akesha.realestate.category.dto.CategoryResponse;
import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.customer.repository.CustomerInterestRepository;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.admin.service.AdminActivityService;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {
    private final PropertyCategoryRepository categories;
    private final PropertyRepository properties;
    private final CustomerInterestRepository interests;
    private final AdminActivityService activity;

    public CategoryService(PropertyCategoryRepository categories, PropertyRepository properties,
                           CustomerInterestRepository interests, AdminActivityService activity) {
        this.categories = categories;
        this.properties = properties;
        this.interests = interests;
        this.activity = activity;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listPublic() {
        return categories.findAllByActiveTrueOrderByNameAsc().stream()
                .map(category -> CategoryResponse.from(category,
                        properties.countByCategoryIdAndDemoFalseAndAvailabilityStatusAndPublicationStatus(category.getId(), PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED)))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getPublic(String slug) {
        return CategoryResponse.from(categories.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category", slug)));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAdmin() {
        return categories.findAll().stream().map(CategoryResponse::from).toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categories.existsBySlug(request.slug())) throw new ConflictException("Category slug already exists");
        var saved = categories.save(new PropertyCategory(request.name().trim(), request.slug(), request.description(),
                request.active() == null || request.active()));
        activity.record("CATEGORY_CREATED", "CATEGORY", saved.getId(), "Category created: " + saved.getName());
        return CategoryResponse.from(saved);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        var category = categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
        if (categories.existsBySlug(request.slug()) && !category.getSlug().equals(request.slug())) {
            throw new ConflictException("Category slug already exists");
        }
        category.update(request.name().trim(), request.slug(), request.description(),
                request.active() == null || request.active());
        activity.record("CATEGORY_UPDATED", "CATEGORY", id, "Category updated: " + category.getName());
        return CategoryResponse.from(category);
    }

    @Transactional
    public void delete(Long id) {
        var category = categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
        if (properties.countByCategoryId(id) > 0 || interests.countByCategoryId(id) > 0) {
            throw new ConflictException("Reassign this category's properties and customer interests before deleting it");
        }
        try {
            categories.delete(category);
        } catch (DataIntegrityViolationException exception) {
            throw new ConflictException("Category is still referenced and cannot be deleted");
        }
    }
}
