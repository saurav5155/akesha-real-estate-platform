package com.akesha.realestate.media.provider;

public record VerifiedMediaAsset(String fileId, String filePath, String url, String thumbnailUrl,
                                 String fileName, String mimeType, long size, Integer width,
                                 Integer height, Integer durationSeconds, String fileType) {}
