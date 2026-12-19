package com.akesha.realestate.property.service;

import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.media.dto.PropertyImageResponse;
import com.akesha.realestate.media.dto.PropertyMediaResponse;
import com.akesha.realestate.media.dto.PropertyVideoResponse;
import com.akesha.realestate.media.repository.PropertyImageRepository;
import com.akesha.realestate.media.repository.PropertyVideoRepository;
import com.akesha.realestate.property.dto.PropertyRequest;
import com.akesha.realestate.property.dto.PropertyResponse;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.property.repository.PropertyRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PropertyService {
    private final PropertyRepository properties;
    private final PropertyCategoryRepository categories;
    private final PropertyImageRepository images;
    private final PropertyVideoRepository videos;
    private final AdminActivityService activity;

    public PropertyService(PropertyRepository properties, PropertyCategoryRepository categories,
                           PropertyImageRepository images, PropertyVideoRepository videos, AdminActivityService activity) {
        this.properties = properties;
        this.categories = categories;
        this.images = images;
        this.videos = videos;
        this.activity = activity;
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertyResponse> listPublic(String categorySlug, int page, int size) {
        var pageable = pageable(page, size);
        Page<Property> result;
        if (categorySlug != null && !categorySlug.isBlank()) {
            categories.findBySlugAndActiveTrue(categorySlug)
                    .orElseThrow(() -> new ResourceNotFoundException("Category", categorySlug));
            result = properties.findAllByDemoFalseAndCategorySlugAndAvailabilityStatusAndPublicationStatus(categorySlug,
                    PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED, pageable);
        } else {
            result = properties.findAllByDemoFalseAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED, pageable);
        }
        return PageResponse.from(result.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertyResponse> listFeatured(int page, int size) {
        var result = properties.findAllByDemoFalseAndFeaturedTrueAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED,
                pageable(page, size));
        return PageResponse.from(result.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public PropertyResponse getPublic(String slug) {
        var property = properties.findBySlugAndDemoFalseAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(slug, PropertyAvailability.AVAILABLE, PropertyPublicationStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Property", slug));
        return toResponse(property);
    }

    @Transactional(readOnly = true)
    public PropertyMediaResponse getPublicMedia(Long propertyId) {
        var property = findProperty(propertyId);
        if (property.isDemo() || property.getAvailabilityStatus() != PropertyAvailability.AVAILABLE || property.getPublicationStatus() != PropertyPublicationStatus.PUBLISHED || !property.getCategory().isActive()) {
            throw new ResourceNotFoundException("Property", propertyId);
        }
        var imageResponses = images.findAllByPropertyIdOrderByDisplayOrderAsc(propertyId).stream()
                .map(PropertyImageResponse::from).toList();
        var videoResponses = videos.findAllByPropertyIdOrderByDisplayOrderAsc(propertyId).stream()
                .map(PropertyVideoResponse::from).toList();
        return new PropertyMediaResponse(imageResponses, videoResponses);
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertyResponse> listAdmin(PropertyPublicationStatus publicationStatus, boolean includeDemo, int page, int size) {
        var result = includeDemo
                ? publicationStatus == null ? properties.findAll(pageable(page, size))
                    : properties.findAllByPublicationStatus(publicationStatus, pageable(page, size))
                : publicationStatus == null ? properties.findAllByDemoFalse(pageable(page, size))
                    : properties.findAllByDemoFalseAndPublicationStatus(publicationStatus, pageable(page, size));
        return PageResponse.from(result.map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public PropertyResponse getAdmin(Long id) { return toResponse(findProperty(id)); }

    @Transactional
    public PropertyResponse create(PropertyRequest request) {
        if (properties.existsBySlug(request.slug())) throw new ConflictException("Property slug already exists");
        var category = categories.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.categoryId()));
        if (!category.isActive()) throw new ConflictException("New properties must use an active category");
        var property = new Property(category, request.title().trim(), request.slug(), request.location().trim(),
                request.price(), request.currency(), request.shortDescription(), request.description(), request.offerType(),
                request.bedrooms(), request.bathrooms(), request.area(), request.areaUnit());
        var saved = properties.save(property);
        activity.record("PROPERTY_CREATED", "PROPERTY", saved.getId(), "Property created as draft: " + saved.getTitle());
        return toResponse(saved);
    }

    @Transactional
    public PropertyResponse update(Long id, PropertyRequest request) {
        var property = findProperty(id);
        if (properties.existsBySlug(request.slug()) && !property.getSlug().equals(request.slug())) {
            throw new ConflictException("Property slug already exists");
        }
        var category = categories.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.categoryId()));
        if (!category.isActive()) throw new ConflictException("Properties must use an active category");
        property.update(category, request.title().trim(), request.slug(), request.location().trim(),
                request.price(), request.currency(), request.shortDescription(), request.description(), request.offerType(),
                request.bedrooms(), request.bathrooms(), request.area(), request.areaUnit());
        activity.record("PROPERTY_UPDATED", "PROPERTY", id, "Property updated: " + property.getTitle());
        return toResponse(property);
    }

    @Transactional
    public void delete(Long id) {
        var property = findProperty(id);
        if (images.countByPropertyId(id) > 0 || videos.countByPropertyId(id) > 0) {
            throw new ConflictException("Remove property media before deleting this property");
        }
        properties.delete(property);
    }

    @Transactional
    public PropertyResponse setFeatured(Long id, boolean featured) {
        var property = findProperty(id);
        property.setFeatured(featured);
        return toResponse(property);
    }

    @Transactional
    public PropertyResponse setAvailability(Long id, PropertyAvailability status) {
        var property = findProperty(id);
        property.setAvailabilityStatus(status);
        return toResponse(property);
    }

    @Transactional
    public PropertyResponse setPublicationStatus(Long id, PropertyPublicationStatus status) {
        var property = findProperty(id);
        if (status == PropertyPublicationStatus.PUBLISHED && property.isDemo()) {
            throw new ConflictException("Demo properties cannot be published");
        }
        property.setPublicationStatus(status);
        activity.record("PROPERTY_" + status.name(), "PROPERTY", id, "Property publication status changed to " + status);
        return toResponse(property);
    }

    @Transactional(readOnly = true)
    public Property findProperty(Long id) {
        return properties.findById(id).orElseThrow(() -> new ResourceNotFoundException("Property", id));
    }

    private PropertyResponse toResponse(Property property) {
        var imageResponses = images.findAllByPropertyIdOrderByDisplayOrderAsc(property.getId()).stream()
                .map(PropertyImageResponse::from).toList();
        var videoResponses = videos.findAllByPropertyIdOrderByDisplayOrderAsc(property.getId()).stream()
                .map(PropertyVideoResponse::from).toList();
        return PropertyResponse.from(property, imageResponses, videoResponses);
    }

    private PageRequest pageable(int page, int size) {
        return PageRequest.of(Math.max(page, 0), Math.max(1, Math.min(size, 50)),
                Sort.by(Sort.Direction.DESC, "updatedAt"));
    }
}
