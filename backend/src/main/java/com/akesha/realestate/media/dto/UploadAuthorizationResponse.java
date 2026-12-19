package com.akesha.realestate.media.dto;

public record UploadAuthorizationResponse(
        String publicKey,
        String token,
        long expire,
        String signature,
        String uploadEndpoint,
        String folder,
        String fileName,
        String mediaType,
        long maxFileSizeBytes,
        int maxFilesPerProperty) {}
