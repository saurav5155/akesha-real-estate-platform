package com.akesha.realestate.property.controller;

import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.property.dto.AvailabilityRequest;
import com.akesha.realestate.property.dto.FeaturedRequest;
import com.akesha.realestate.property.dto.PropertyRequest;
import com.akesha.realestate.property.dto.PropertyResponse;
import com.akesha.realestate.property.dto.PublicationStatusRequest;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import com.akesha.realestate.media.dto.PropertyMediaResponse;
import com.akesha.realestate.property.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PropertyController {
    private final PropertyService service;
    public PropertyController(PropertyService service) { this.service = service; }

    @GetMapping("/properties")
    public PageResponse<PropertyResponse> publicProperties(
            @RequestParam(required = false) String categorySlug,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return service.listPublic(categorySlug, page, size);
    }

    @GetMapping("/properties/featured")
    public PageResponse<PropertyResponse> featured(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return service.listFeatured(page, size);
    }

    @GetMapping("/properties/{slug}")
    public PropertyResponse publicProperty(@PathVariable String slug) { return service.getPublic(slug); }

    @GetMapping("/properties/{id}/media")
    public PropertyMediaResponse publicMedia(@PathVariable Long id) { return service.getPublicMedia(id); }

    @GetMapping("/admin/properties")
    public PageResponse<PropertyResponse> adminProperties(
            @RequestParam(required = false) PropertyPublicationStatus publicationStatus,
            @RequestParam(defaultValue = "true") boolean includeDemo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.listAdmin(publicationStatus, includeDemo, page, size);
    }

    @GetMapping("/admin/properties/{id}")
    public PropertyResponse adminProperty(@PathVariable Long id) { return service.getAdmin(id); }

    @PostMapping("/admin/properties")
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyResponse create(@Valid @RequestBody PropertyRequest request) { return service.create(request); }

    @PutMapping("/admin/properties/{id}")
    public PropertyResponse update(@PathVariable Long id, @Valid @RequestBody PropertyRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/admin/properties/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }

    @PatchMapping("/admin/properties/{id}/featured")
    public PropertyResponse featured(@PathVariable Long id, @Valid @RequestBody FeaturedRequest request) {
        return service.setFeatured(id, request.featured());
    }

    @PatchMapping("/admin/properties/{id}/availability")
    public PropertyResponse availability(@PathVariable Long id, @Valid @RequestBody AvailabilityRequest request) {
        return service.setAvailability(id, request.availabilityStatus());
    }

    @PatchMapping("/admin/properties/{id}/publication-status")
    public PropertyResponse publicationStatus(@PathVariable Long id, @Valid @RequestBody PublicationStatusRequest request) {
        return service.setPublicationStatus(id, request.publicationStatus());
    }
}
