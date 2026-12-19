package com.akesha.realestate.listingrequest.service;

import com.akesha.realestate.category.repository.PropertyCategoryRepository;
import com.akesha.realestate.admin.service.AdminActivityService;
import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.listingrequest.dto.*;
import com.akesha.realestate.listingrequest.entity.*;
import com.akesha.realestate.listingrequest.repository.ListingRequestRepository;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.repository.PropertyRepository;
import java.util.Locale;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ListingRequestService {
    private final ListingRequestRepository requests;
    private final PropertyCategoryRepository categories;
    private final PropertyRepository properties;
    private final AdminActivityService activity;
    public ListingRequestService(ListingRequestRepository requests, PropertyCategoryRepository categories, PropertyRepository properties,
                                 AdminActivityService activity) {
        this.requests = requests; this.categories = categories; this.properties = properties; this.activity = activity;
    }
    @Transactional
    public ListingRequestReceipt submit(ListingRequestCreate input) {
        var category = categories.findById(input.categoryId()).orElseThrow(() -> new ResourceNotFoundException("Category", input.categoryId()));
        if (!category.isActive()) throw new ConflictException("Choose an active property category");
        var request = new ListingRequest(input.ownerName().trim(), input.mobileNumber().trim(), category, input.offerType(),
                input.title().trim(), input.location().trim(), input.price(), input.description() == null ? null : input.description().trim());
        return ListingRequestReceipt.from(requests.save(request));
    }
    @Transactional(readOnly = true)
    public PageResponse<ListingRequestResponse> list(ListingRequestStatus status, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(100, size)), Sort.by(Sort.Direction.DESC, "createdAt"));
        var result = status == null ? requests.findAllByOrderByCreatedAtDesc(pageable) : requests.findAllByStatusOrderByCreatedAtDesc(status, pageable);
        return PageResponse.from(result.map(ListingRequestResponse::from));
    }
    @Transactional
    public ListingRequestResponse decide(Long id, ListingRequestDecision decision) {
        var request = requests.findById(id).orElseThrow(() -> new ResourceNotFoundException("Listing request", id));
        if (request.getStatus() != ListingRequestStatus.PENDING) throw new ConflictException("This listing request has already been reviewed");
        if (decision.status() == ListingRequestStatus.PENDING) throw new ConflictException("Choose approve or reject");
        if (decision.status() == ListingRequestStatus.APPROVED) {
            if (!request.getCategory().isActive()) throw new ConflictException("Reactivate the submitted category before approving this request");
        }
        request.decide(decision.status(), decision.reviewNote() == null ? null : decision.reviewNote().trim(), null);
        activity.record("LISTING_REQUEST_" + decision.status(), "LISTING_REQUEST", id,
                "Owner listing request " + decision.status().name().toLowerCase(Locale.ROOT));
        return ListingRequestResponse.from(request);
    }

    @Transactional
    public ListingRequestResponse convert(Long id) {
        var request = requests.findById(id).orElseThrow(() -> new ResourceNotFoundException("Listing request", id));
        if (request.getStatus() != ListingRequestStatus.APPROVED) throw new ConflictException("Only approved requests can be converted");
        if (request.getCreatedProperty() != null) throw new ConflictException("This request has already been converted");
        if (!request.getCategory().isActive()) throw new ConflictException("Reactivate the submitted category before converting this request");
        var slug = uniqueSlug(request.getTitle(), id);
        String description = request.getDescription();
        String summary = description == null ? null : description.substring(0, Math.min(500, description.length()));
        Property draft = properties.save(new Property(request.getCategory(), request.getTitle(), slug, request.getLocation(),
                request.getPrice(), "INR", summary, description, request.getOfferType()));
        request.setCreatedProperty(draft);
        activity.record("LISTING_REQUEST_CONVERTED", "LISTING_REQUEST", id, "Approved owner request converted to a draft property");
        return ListingRequestResponse.from(request);
    }
    private String uniqueSlug(String title, Long id) {
        String base = title.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (base.isBlank()) base = "property";
        String slug = base;
        int suffix = 1;
        while (properties.existsBySlug(slug)) slug = base + "-" + id + (suffix++ == 1 ? "" : "-" + suffix);
        return slug;
    }
}
