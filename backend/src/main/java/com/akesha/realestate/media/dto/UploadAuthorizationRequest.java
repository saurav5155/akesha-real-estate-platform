package com.akesha.realestate.media.dto;

import com.akesha.realestate.media.entity.MediaType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record UploadAuthorizationRequest(
        @NotNull Long propertyId,
        @NotNull MediaType mediaType,
        @NotBlank String fileName,
        @NotBlank String mimeType,
        @Positive long fileSize) {}
