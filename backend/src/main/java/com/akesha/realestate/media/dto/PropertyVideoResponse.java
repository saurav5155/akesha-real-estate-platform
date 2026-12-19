package com.akesha.realestate.media.dto;

import com.akesha.realestate.media.entity.PropertyVideo;

public record PropertyVideoResponse(Long id, String deliveryUrl, String thumbnailUrl, String fileName,
                                    String mimeType, long fileSize, Integer width, Integer height,
                                    Integer durationSeconds, int displayOrder) {
    public static PropertyVideoResponse from(PropertyVideo value) {
        return new PropertyVideoResponse(value.getId(), value.getDeliveryUrl(), value.getThumbnailUrl(),
                value.getFileName(), value.getMimeType(), value.getFileSize(), value.getWidth(),
                value.getHeight(), value.getDurationSeconds(), value.getDisplayOrder());
    }
}
