package com.akesha.realestate.website.controller;

import com.akesha.realestate.website.dto.WebsiteSettingResponse;
import com.akesha.realestate.website.dto.WebsiteSettingsRequest;
import com.akesha.realestate.website.service.WebsiteSettingsService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class WebsiteSettingsController {
    private final WebsiteSettingsService service;
    public WebsiteSettingsController(WebsiteSettingsService service) { this.service = service; }

    @GetMapping("/website-settings/public")
    public WebsiteSettingResponse publicSettings() { return service.publicSettings(); }

    @PutMapping("/admin/website-settings")
    public WebsiteSettingResponse update(@Valid @RequestBody WebsiteSettingsRequest request) {
        return service.updatePublicSettings(request.settings());
    }
}
