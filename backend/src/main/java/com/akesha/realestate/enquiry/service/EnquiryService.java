package com.akesha.realestate.enquiry.service;

import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.enquiry.dto.EnquiryRequest;
import com.akesha.realestate.enquiry.dto.EnquiryResponse;
import com.akesha.realestate.enquiry.entity.Enquiry;
import com.akesha.realestate.enquiry.entity.EnquiryStatus;
import com.akesha.realestate.enquiry.repository.EnquiryRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import com.akesha.realestate.property.repository.PropertyRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;

@Service
public class EnquiryService {
    private final EnquiryRepository enquiries;
    private final PropertyRepository properties;
    private final PropertyCategoryRepository categories;
    private final AdminActivityService activity;

    public EnquiryService(EnquiryRepository enquiries, PropertyRepository properties,
                          PropertyCategoryRepository categories, AdminActivityService activity) {
        this.enquiries = enquiries;
        this.properties = properties;
        this.categories = categories;
        this.activity = activity;
    }

    @Transactional
    public EnquiryResponse create(EnquiryRequest request) {
        var property = request.propertyId() == null ? null : properties.findById(request.propertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", request.propertyId()));
        var category = request.preferredCategoryId() == null ? null : categories.findById(request.preferredCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.preferredCategoryId()));
        if (category != null && !category.isActive()) {
            throw new ConflictException("Select an active property category");
        }
        return EnquiryResponse.from(enquiries.save(new Enquiry(property, category, request.contactName().trim(),
                request.mobileNumber().trim(), request.enquiryType(), clean(request.preferredLocation()),
                clean(request.budget()), request.message(), request.privacyConsent(),
                request.privacyConsent() ? Instant.now() : null)));
    }

    @Transactional(readOnly = true)
    public PageResponse<EnquiryResponse> list(int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.max(1, Math.min(size, 100)),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.from(enquiries.findAllByOrderByCreatedAtDesc(pageable).map(EnquiryResponse::from));
    }

    @Transactional
    public EnquiryResponse updateStatus(Long id, EnquiryStatus status) {
        var enquiry = enquiries.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enquiry", id));
        enquiry.setStatus(status);
        activity.record("ENQUIRY_STATUS_CHANGED", "ENQUIRY", id, "Enquiry status changed to " + status);
        return EnquiryResponse.from(enquiry);
    }

    @Transactional
    public EnquiryResponse updateNotes(Long id, String internalNotes) {
        var enquiry = enquiries.findById(id).orElseThrow(() -> new ResourceNotFoundException("Enquiry", id));
        enquiry.setInternalNotes(internalNotes == null || internalNotes.isBlank() ? null : internalNotes.trim());
        activity.record("ENQUIRY_NOTES_UPDATED", "ENQUIRY", id, "Internal enquiry notes updated");
        return EnquiryResponse.from(enquiry);
    }

    private String clean(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
