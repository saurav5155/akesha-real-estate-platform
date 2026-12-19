package com.akesha.realestate.media.service;

import com.akesha.realestate.category.entity.PropertyCategory;
import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.media.dto.RegisterMediaRequest;
import com.akesha.realestate.media.dto.UpdateMediaRequest;
import com.akesha.realestate.media.dto.UploadAuthorizationRequest;
import com.akesha.realestate.media.entity.MediaType;
import com.akesha.realestate.media.entity.PropertyImage;
import com.akesha.realestate.media.entity.PropertyVideo;
import com.akesha.realestate.media.provider.VerifiedMediaAsset;
import com.akesha.realestate.media.repository.PropertyImageRepository;
import com.akesha.realestate.media.repository.PropertyVideoRepository;
import com.akesha.realestate.media.repository.MediaDeletionJobRepository;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.service.PropertyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PropertyMediaServiceTest {
    @Mock PropertyService properties;
    @Mock PropertyImageRepository images;
    @Mock PropertyVideoRepository videos;
    @Mock MediaDeletionJobRepository deletionJobs;
    @Mock MediaStorageService storage;
    @Spy Property property = new Property(new PropertyCategory("Residential", "residential", null),
            "Test property", "test-property", "Patna", BigDecimal.ONE, "INR", null, null);

    PropertyMediaService service;

    @BeforeEach
    void setUp() {
        service = new PropertyMediaService(properties, images, videos, deletionJobs, storage,
                "https://ik.imagekit.io/test", 10, 3, 20_971_520L, 104_857_600L, 3_000_000_000L);
        lenient().doReturn(55L).when(property).getId();
        lenient().when(properties.findProperty(55L)).thenReturn(property);
    }

    @Test
    void authorizesSupportedImageAndSanitizesItsFilename() {
        when(images.countByPropertyId(55L)).thenReturn(0L);
        when(storage.generateUploadAuthorization()).thenReturn(
                new MediaStorageService.UploadAuthorization("public", "token", 123L, "signature", "https://upload"));

        var response = service.authorize(new UploadAuthorizationRequest(55L, MediaType.IMAGE,
                "front view(1).jpg", "image/jpeg", 1024L));

        assertEquals("akesha-real-estate/properties/55/images", response.folder());
        assertEquals("front_view_1_.jpg", response.fileName());
        assertEquals(10, response.maxFilesPerProperty());
    }

    @Test
    void rejectsDisallowedMediaBeforeRequestingProviderAuthorization() {
        var request = new UploadAuthorizationRequest(55L, MediaType.IMAGE,
                "document.pdf", "application/pdf", 1024L);

        assertThrows(ConflictException.class, () -> service.authorize(request));
        verify(storage, never()).generateUploadAuthorization();
    }

    @Test
    void rejectsImagesWhenThePropertyLimitIsReached() {
        when(images.countByPropertyId(55L)).thenReturn(10L);

        assertThrows(ConflictException.class, () -> service.authorize(new UploadAuthorizationRequest(
                55L, MediaType.IMAGE, "front.jpg", "image/jpeg", 1024L)));
        verify(storage, never()).generateUploadAuthorization();
    }

    @Test
    void deletesProviderAssetWhenVerificationRejectsItsFolder() {
        when(images.countByPropertyId(55L)).thenReturn(0L);
        when(storage.verifyUploadedAsset("asset-1")).thenReturn(new VerifiedMediaAsset("asset-1",
                "/wrong-folder/photo.jpg", "https://ik.imagekit.io/test/photo.jpg", null,
                "photo.jpg", "image/jpeg", 1024, 800, 600, null, "image"));

        assertThrows(ConflictException.class, () -> service.register(55L, MediaType.IMAGE,
                new RegisterMediaRequest("asset-1", 0, true)));
        verify(storage).deleteAsset("asset-1");
        verify(images, never()).save(any());
    }

    @Test
    void movesImagesAndNormalizesDisplayOrderWithoutDuplicates() {
        var first = new PropertyImage(property, "image-1", "/images/1.jpg", "https://cdn/1.jpg", null,
                "1.jpg", "image/jpeg", 1000, 800, 600, 0, true);
        var second = new PropertyImage(property, "image-2", "/images/2.jpg", "https://cdn/2.jpg", null,
                "2.jpg", "image/jpeg", 1000, 800, 600, 1, false);
        when(images.findById(2L)).thenReturn(Optional.of(second));
        when(images.findAllByPropertyIdOrderByDisplayOrderAsc(55L)).thenReturn(List.of(first, second));

        service.update(2L, MediaType.IMAGE, new UpdateMediaRequest(0, false));

        assertEquals(0, second.getDisplayOrder());
        assertEquals(1, first.getDisplayOrder());
        assertEquals(true, first.isPrimary());
    }

    @Test
    void movesVideosWithinTheirOwnPropertyOrder() {
        var first = new PropertyVideo(property, "video-1", "/videos/1.mp4", "https://cdn/1.mp4", null,
                "1.mp4", "video/mp4", 1000, 800, 600, 20, 0);
        var second = new PropertyVideo(property, "video-2", "/videos/2.mp4", "https://cdn/2.mp4", null,
                "2.mp4", "video/mp4", 1000, 800, 600, 20, 1);
        when(videos.findById(2L)).thenReturn(Optional.of(second));
        when(videos.findAllByPropertyIdOrderByDisplayOrderAsc(55L)).thenReturn(List.of(first, second));

        service.update(2L, MediaType.VIDEO, new UpdateMediaRequest(0, false));

        assertEquals(0, second.getDisplayOrder());
        assertEquals(1, first.getDisplayOrder());
    }

    @Test
    void keepsDatabaseDeleteSuccessfulAndQueuesProviderCleanupForRetry() {
        var image = new PropertyImage(property, "image-1", "/images/1.jpg", "https://cdn/1.jpg", null,
                "1.jpg", "image/jpeg", 1000, 800, 600, 0, false);
        when(images.findById(2L)).thenReturn(Optional.of(image));
        doThrow(new RuntimeException("provider unavailable")).when(storage).deleteAsset("image-1");

        service.delete(2L, MediaType.IMAGE);

        verify(images).delete(image);
        verify(deletionJobs).save(any());
    }
}
