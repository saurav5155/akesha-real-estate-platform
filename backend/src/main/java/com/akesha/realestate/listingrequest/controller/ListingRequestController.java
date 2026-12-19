package com.akesha.realestate.listingrequest.controller;

import com.akesha.realestate.common.dto.PageResponse;
import com.akesha.realestate.listingrequest.dto.*;
import com.akesha.realestate.listingrequest.entity.ListingRequestStatus;
import com.akesha.realestate.listingrequest.service.ListingRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ListingRequestController {
    private final ListingRequestService service;
    public ListingRequestController(ListingRequestService service) { this.service = service; }
    @PostMapping("/listing-requests") @ResponseStatus(HttpStatus.CREATED)
    public ListingRequestReceipt submit(@Valid @RequestBody ListingRequestCreate request) { return service.submit(request); }
    @GetMapping("/admin/listing-requests")
    public PageResponse<ListingRequestResponse> list(@RequestParam(required = false) ListingRequestStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "25") int size) { return service.list(status, page, size); }
    @PatchMapping("/admin/listing-requests/{id}/decision")
    public ListingRequestResponse decide(@PathVariable Long id, @Valid @RequestBody ListingRequestDecision decision) { return service.decide(id, decision); }
    @PostMapping("/admin/listing-requests/{id}/convert")
    public ListingRequestResponse convert(@PathVariable Long id) { return service.convert(id); }
}
