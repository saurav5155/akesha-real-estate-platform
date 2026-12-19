package com.akesha.realestate.website.service;

import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.website.repository.WebsiteSettingRepository;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class WebsiteSettingsServiceTest {
    private final WebsiteSettingRepository repository = mock(WebsiteSettingRepository.class);
    private final WebsiteSettingsService service = new WebsiteSettingsService(repository);

    @Test
    void refusesNonPublicOrUnsupportedSettingsKeys() {
        assertThrows(ConflictException.class, () -> service.updatePublicSettings(
                Map.of("imagekit.privateKey", "should-not-be-persisted")));
    }

    @Test
    void refusesInsecurePublicSocialLinks() {
        assertThrows(ConflictException.class, () -> service.updatePublicSettings(
                Map.of("public.contact.instagram", "http://example.com/profile")));
    }

    @Test
    void rejectsMalformedContactEmail() {
        when(repository.findByKey("public.contact.email")).thenReturn(Optional.empty());
        assertThrows(ConflictException.class, () -> service.updatePublicSettings(
                Map.of("public.contact.email", "not-an-email")));
    }
}
