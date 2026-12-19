package com.akesha.realestate.website.service;

import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.website.dto.WebsiteSettingResponse;
import com.akesha.realestate.website.entity.WebsiteSetting;
import com.akesha.realestate.website.repository.WebsiteSettingRepository;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WebsiteSettingsService {
    private static final String PUBLIC_PREFIX = "public.";
    private static final Set<String> EDITABLE_KEYS = Set.of(
            "public.business.name", "public.business.legalName", "public.contact.phone",
            "public.contact.whatsapp", "public.contact.email", "public.contact.address",
            "public.contact.instagram", "public.contact.facebook", "public.contact.website");
    private final WebsiteSettingRepository settings;

    public WebsiteSettingsService(WebsiteSettingRepository settings) { this.settings = settings; }

    @Transactional(readOnly = true)
    public WebsiteSettingResponse publicSettings() {
        var values = settings.findAllByKeyStartingWithOrderByKeyAsc(PUBLIC_PREFIX).stream()
                .collect(Collectors.toMap(WebsiteSetting::getKey, WebsiteSetting::getValue));
        return new WebsiteSettingResponse(values);
    }

    @Transactional
    public WebsiteSettingResponse updatePublicSettings(Map<String, String> values) {
        for (var entry : values.entrySet()) {
            if (entry.getKey() == null || !EDITABLE_KEYS.contains(entry.getKey())) {
                throw new ConflictException("This public website setting cannot be changed through this endpoint");
            }
            if (entry.getValue() == null || entry.getValue().length() > 500) {
                throw new ConflictException("Website setting values must be 500 characters or fewer");
            }
            if (entry.getKey().endsWith(".instagram") || entry.getKey().endsWith(".facebook") || entry.getKey().endsWith(".website")) {
                if (!entry.getValue().isBlank() && !entry.getValue().matches("https://[^\\s]+")) {
                    throw new ConflictException("Social and website links must use HTTPS");
                }
            }
            if (entry.getKey().equals("public.contact.email") && !entry.getValue().isBlank()
                    && !entry.getValue().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
                throw new ConflictException("Enter a valid contact email address");
            }
            settings.findByKey(entry.getKey()).ifPresentOrElse(existing -> existing.setValue(entry.getValue()),
                    () -> settings.save(new WebsiteSetting(entry.getKey(), entry.getValue())));
        }
        return publicSettings();
    }
}
