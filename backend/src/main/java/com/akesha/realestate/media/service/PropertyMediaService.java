package com.akesha.realestate.media.service;

import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.common.exception.ResourceNotFoundException;
import com.akesha.realestate.media.dto.MediaUsageResponse;
import com.akesha.realestate.media.dto.PropertyImageResponse;
import com.akesha.realestate.media.dto.PropertyMediaResponse;
import com.akesha.realestate.media.dto.PropertyVideoResponse;
import com.akesha.realestate.media.dto.RegisterMediaRequest;
import com.akesha.realestate.media.dto.UpdateMediaRequest;
import com.akesha.realestate.media.dto.UploadAuthorizationRequest;
import com.akesha.realestate.media.dto.UploadAuthorizationResponse;
import com.akesha.realestate.media.entity.MediaType;
import com.akesha.realestate.media.entity.MediaDeletionJob;
import com.akesha.realestate.media.entity.PropertyImage;
import com.akesha.realestate.media.entity.PropertyVideo;
import com.akesha.realestate.media.provider.VerifiedMediaAsset;
import com.akesha.realestate.media.repository.PropertyImageRepository;
import com.akesha.realestate.media.repository.PropertyVideoRepository;
import com.akesha.realestate.media.repository.MediaDeletionJobRepository;
import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.service.PropertyService;
import java.util.ArrayList;
import java.util.Locale;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PropertyMediaService {
    private static final Logger log = LoggerFactory.getLogger(PropertyMediaService.class);
    private static final long DEFAULT_STORAGE_ALERT = 3_000_000_000L;
    private final PropertyService properties;
    private final PropertyImageRepository images;
    private final PropertyVideoRepository videos;
    private final MediaDeletionJobRepository deletionJobs;
    private final MediaStorageService storage;
    private final String urlEndpoint;
    private final int maxImages;
    private final int maxVideos;
    private final long maxImageBytes;
    private final long maxVideoBytes;
    private final long storageAlertBytes;

    public PropertyMediaService(PropertyService properties, PropertyImageRepository images,
            PropertyVideoRepository videos, MediaDeletionJobRepository deletionJobs, MediaStorageService storage,
            @Value("${imagekit.url-endpoint:}") String urlEndpoint,
            @Value("${imagekit.upload.max-images-per-property:10}") int maxImages,
            @Value("${imagekit.upload.max-videos-per-property:3}") int maxVideos,
            @Value("${imagekit.upload.max-image-size-bytes:20971520}") long maxImageBytes,
            @Value("${imagekit.upload.max-video-size-bytes:104857600}") long maxVideoBytes,
            @Value("${imagekit.upload.storage-alert-bytes:3000000000}") long storageAlertBytes) {
        this.properties = properties;
        this.images = images;
        this.videos = videos;
        this.deletionJobs = deletionJobs;
        this.storage = storage;
        this.urlEndpoint = urlEndpoint == null ? "" : urlEndpoint.replaceAll("/+$", "");
        this.maxImages = maxImages;
        this.maxVideos = maxVideos;
        this.maxImageBytes = maxImageBytes;
        this.maxVideoBytes = maxVideoBytes;
        this.storageAlertBytes = storageAlertBytes > 0 ? storageAlertBytes : DEFAULT_STORAGE_ALERT;
    }

    @Transactional(readOnly = true)
    public UploadAuthorizationResponse authorize(UploadAuthorizationRequest request) {
        Property property = properties.findProperty(request.propertyId());
        validateRequest(request);
        validateCapacity(property.getId(), request.mediaType());
        var authorization = storage.generateUploadAuthorization();
        String folder = folder(property.getId(), request.mediaType());
        return new UploadAuthorizationResponse(authorization.publicKey(), authorization.token(),
                authorization.expire(), authorization.signature(), authorization.uploadEndpoint(),
                folder, sanitizeFileName(request.fileName()), request.mediaType().name(),
                request.mediaType() == MediaType.IMAGE ? maxImageBytes : maxVideoBytes,
                request.mediaType() == MediaType.IMAGE ? maxImages : maxVideos);
    }

    @Transactional
    public PropertyMediaResponse register(Long propertyId, MediaType mediaType, RegisterMediaRequest request) {
        Property property = properties.findProperty(propertyId);
        validateCapacity(propertyId, mediaType);
        VerifiedMediaAsset asset = storage.verifyUploadedAsset(request.fileId());
        if (images.existsByImageKitFileId(request.fileId()) || videos.existsByImageKitFileId(request.fileId())) {
            throw new ConflictException("This uploaded asset is already registered");
        }
        try {
            validateAsset(propertyId, mediaType, asset);
            if (!request.fileId().equals(asset.fileId())) {
                throw new ConflictException("ImageKit returned details for a different uploaded asset");
            }
            if (mediaType == MediaType.IMAGE) {
                if (request.primary()) images.findAllByPropertyIdOrderByDisplayOrderAsc(propertyId)
                        .forEach(existing -> existing.setPrimary(false));
                if (request.primary()) images.flush();
                var saved = images.save(new PropertyImage(property, asset.fileId(), asset.filePath(),
                        asset.url(), asset.thumbnailUrl(), asset.fileName(), asset.mimeType(), asset.size(),
                        asset.width(), asset.height(), request.displayOrder(), request.primary()));
                return propertyMedia(propertyId, saved, null);
            }
            var saved = videos.save(new PropertyVideo(property, asset.fileId(), asset.filePath(),
                    asset.url(), asset.thumbnailUrl(), asset.fileName(), asset.mimeType(), asset.size(),
                    asset.width(), asset.height(), asset.durationSeconds(), request.displayOrder()));
            return propertyMedia(propertyId, null, saved);
        } catch (RuntimeException exception) {
            try { storage.deleteAsset(request.fileId()); }
            catch (RuntimeException cleanupException) { enqueueDeletion(request.fileId(), cleanupException); }
            throw exception;
        }
    }

    @Transactional
    public void delete(Long mediaId, MediaType type) {
        if (type == MediaType.IMAGE) {
            PropertyImage media = images.findById(mediaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Property image", mediaId));
            images.delete(media);
            if (media.isPrimary()) {
                images.findAllByPropertyIdOrderByDisplayOrderAsc(media.getProperty().getId()).stream().findFirst()
                        .ifPresent(next -> next.setPrimary(true));
            }
            deleteProviderAssetOrQueue(media.getImageKitFileId());
        } else {
            PropertyVideo media = videos.findById(mediaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Property video", mediaId));
            videos.delete(media);
            deleteProviderAssetOrQueue(media.getImageKitFileId());
        }
    }

    @Scheduled(fixedDelayString = "${media.deletion.retry-delay-ms:60000}")
    @Transactional
    public void retryProviderDeletions() {
        for (MediaDeletionJob job : deletionJobs.findTop50ByNextAttemptAtBeforeOrderByCreatedAtAsc(Instant.now())) {
            try {
                storage.deleteAsset(job.getProviderFileId());
                deletionJobs.delete(job);
            } catch (RuntimeException exception) {
                job.failed(exception.getMessage());
                log.warn("Provider media deletion retry failed for queued asset id {}", job.getProviderFileId());
            }
        }
    }

    private void deleteProviderAssetOrQueue(String fileId) {
        try {
            storage.deleteAsset(fileId);
        } catch (RuntimeException exception) {
            enqueueDeletion(fileId, exception);
        }
    }

    private void enqueueDeletion(String fileId, RuntimeException exception) {
        if (fileId == null || fileId.isBlank() || deletionJobs.existsByProviderFileId(fileId)) return;
        MediaDeletionJob job = new MediaDeletionJob(fileId);
        job.failed(exception.getMessage());
        deletionJobs.save(job);
        log.warn("Queued provider media deletion for retry, asset id {}", fileId);
    }

    @Transactional
    public void update(Long mediaId, MediaType type, UpdateMediaRequest request) {
        if (type == MediaType.IMAGE) {
            PropertyImage media = images.findById(mediaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Property image", mediaId));
            var ordered = new ArrayList<>(images.findAllByPropertyIdOrderByDisplayOrderAsc(media.getProperty().getId()));
            moveImage(ordered, media, request.displayOrder());
            if (request.primary()) ordered.forEach(existing -> existing.setPrimary(false));
            media.setPrimary(request.primary());
        } else {
            PropertyVideo media = videos.findById(mediaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Property video", mediaId));
            var ordered = new ArrayList<>(videos.findAllByPropertyIdOrderByDisplayOrderAsc(media.getProperty().getId()));
            moveVideo(ordered, media, request.displayOrder());
        }
    }

    private static void moveImage(ArrayList<PropertyImage> ordered, PropertyImage selected, int target) {
        ordered.remove(selected);
        ordered.add(Math.max(0, Math.min(target, ordered.size())), selected);
        for (int index = 0; index < ordered.size(); index++) ordered.get(index).setDisplayOrder(index);
    }

    private static void moveVideo(ArrayList<PropertyVideo> ordered, PropertyVideo selected, int target) {
        ordered.remove(selected);
        ordered.add(Math.max(0, Math.min(target, ordered.size())), selected);
        for (int index = 0; index < ordered.size(); index++) ordered.get(index).setDisplayOrder(index);
    }

    @Transactional(readOnly = true)
    public MediaUsageResponse usage() {
        long imageBytes = images.sumAllFileSizes();
        long videoBytes = videos.sumAllFileSizes();
        long totalBytes = imageBytes + videoBytes;
        long percent = Math.min(100, Math.round((double) totalBytes * 100 / storageAlertBytes));
        return new MediaUsageResponse("ImageKit", images.count(), videos.count(), totalBytes,
                storageAlertBytes, percent, null, null, "https://imagekit.io/dashboard/usage-analytics");
    }

    private void validateRequest(UploadAuthorizationRequest request) {
        String mime = request.mimeType().toLowerCase(Locale.ROOT);
        long maxSize = request.mediaType() == MediaType.IMAGE ? maxImageBytes : maxVideoBytes;
        if (request.fileSize() > maxSize) throw new ConflictException("File exceeds the configured upload size limit");
        if (!allowedMime(request.mediaType(), mime)) throw new ConflictException("This file type is not supported");
        if (request.fileName().length() > 255) throw new ConflictException("File name is too long");
    }

    private void validateCapacity(Long propertyId, MediaType type) {
        if (type == MediaType.IMAGE && images.countByPropertyId(propertyId) >= maxImages) {
            throw new ConflictException("This property has reached the image limit");
        }
        if (type == MediaType.VIDEO && videos.countByPropertyId(propertyId) >= maxVideos) {
            throw new ConflictException("This property has reached the video limit");
        }
    }

    private void validateAsset(Long propertyId, MediaType type, VerifiedMediaAsset asset) {
        String expectedFolder = folder(propertyId, type);
        if (asset.fileId() == null || asset.fileId().isBlank() || asset.filePath() == null
                || !asset.filePath().startsWith("/" + expectedFolder + "/")) {
            throw new ConflictException("Uploaded asset is not in the assigned property folder");
        }
        if (asset.url() == null || urlEndpoint.isBlank() || !asset.url().startsWith(urlEndpoint + "/")) {
            throw new ConflictException("Uploaded asset does not belong to the configured ImageKit endpoint");
        }
        if (asset.size() <= 0 || asset.size() > (type == MediaType.IMAGE ? maxImageBytes : maxVideoBytes)) {
            throw new ConflictException("Uploaded asset exceeds the allowed file size");
        }
        if (!allowedMime(type, asset.mimeType() == null ? "" : asset.mimeType().toLowerCase(Locale.ROOT))) {
            throw new ConflictException("ImageKit asset type does not match the permitted media type");
        }
        String fileType = asset.fileType() == null ? "" : asset.fileType().toLowerCase(Locale.ROOT);
        if (!fileType.equals(type == MediaType.IMAGE ? "image" : "video")) {
            throw new ConflictException("ImageKit verified a different asset type than expected");
        }
    }

    private PropertyMediaResponse propertyMedia(Long propertyId, PropertyImage image, PropertyVideo video) {
        return new PropertyMediaResponse(images.findAllByPropertyIdOrderByDisplayOrderAsc(propertyId).stream()
                .map(PropertyImageResponse::from).toList(), videos.findAllByPropertyIdOrderByDisplayOrderAsc(propertyId)
                .stream().map(PropertyVideoResponse::from).toList());
    }

    private static boolean allowedMime(MediaType type, String mime) {
        return type == MediaType.IMAGE
                ? mime.equals("image/jpeg") || mime.equals("image/png") || mime.equals("image/webp") || mime.equals("image/avif")
                : mime.equals("video/mp4") || mime.equals("video/webm") || mime.equals("video/quicktime");
    }

    private static String folder(Long propertyId, MediaType type) {
        return "akesha-real-estate/properties/" + propertyId + (type == MediaType.IMAGE ? "/images" : "/videos");
    }

    private static String sanitizeFileName(String fileName) {
        String sanitized = fileName.replaceAll("[^A-Za-z0-9._-]", "_");
        return sanitized.length() > 180 ? sanitized.substring(sanitized.length() - 180) : sanitized;
    }
}
