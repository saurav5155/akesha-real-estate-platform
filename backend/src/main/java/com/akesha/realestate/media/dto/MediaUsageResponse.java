package com.akesha.realestate.media.dto;

public record MediaUsageResponse(
        String provider,
        long registeredImages,
        long registeredVideos,
        long registeredStorageBytes,
        long configuredStorageAlertBytes,
        long storagePercent,
        String bandwidthUsage,
        String videoProcessingUsage,
        String usageDashboardUrl) {}
