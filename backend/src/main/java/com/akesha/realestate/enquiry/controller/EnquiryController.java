package com.akesha.realestate.enquiry.controller;

import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.enquiry.dto.EnquiryRequest;
import com.akesha.realestate.enquiry.dto.EnquiryResponse;
import com.akesha.realestate.enquiry.dto.EnquiryStatusRequest;
import com.akesha.realestate.enquiry.dto.EnquiryNotesRequest;
import com.akesha.realestate.enquiry.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class EnquiryController {
    private final EnquiryService service;
    public EnquiryController(EnquiryService service) { this.service = service; }

    @PostMapping("/enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public EnquiryResponse create(@Valid @RequestBody EnquiryRequest request) { return service.create(request); }

    @GetMapping("/admin/enquiries")
    public PageResponse<EnquiryResponse> list(@RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "25") int size) {
        return service.list(page, size);
    }

    @PatchMapping("/admin/enquiries/{id}/status")
    public EnquiryResponse updateStatus(@PathVariable Long id, @Valid @RequestBody EnquiryStatusRequest request) {
        return service.updateStatus(id, request.status());
    }

    @PatchMapping("/admin/enquiries/{id}/notes")
    public EnquiryResponse updateNotes(@PathVariable Long id, @Valid @RequestBody EnquiryNotesRequest request) {
        return service.updateNotes(id, request.internalNotes());
    }
}
