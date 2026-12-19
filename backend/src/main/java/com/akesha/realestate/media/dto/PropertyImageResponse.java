package com.akesha.realestate.media.dto;

import com.akesha.realestate.media.entity.PropertyImage;

public record PropertyImageResponse(Long id, String deliveryUrl, String thumbnailUrl, String fileName,
                                    String mimeType, long fileSize, Integer width, Integer height,
                                    boolean primary, int displayOrder) {
    public static PropertyImageResponse from(PropertyImage value) {
        return new PropertyImageResponse(value.getId(), value.getDeliveryUrl(), value.getThumbnailUrl(),
                value.getFileName(), value.getMimeType(), value.getFileSize(), value.getWidth(),
                value.getHeight(), value.isPrimary(), value.getDisplayOrder());
    }
}
