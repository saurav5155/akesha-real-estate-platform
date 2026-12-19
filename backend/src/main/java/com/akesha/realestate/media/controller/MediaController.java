package com.akesha.realestate.media.controller;

import com.akesha.realestate.media.dto.MediaUsageResponse;
import com.akesha.realestate.media.dto.RegisterMediaRequest;
import com.akesha.realestate.media.dto.UpdateMediaRequest;
import com.akesha.realestate.media.dto.UploadAuthorizationRequest;
import com.akesha.realestate.media.dto.UploadAuthorizationResponse;
import com.akesha.realestate.media.dto.PropertyMediaResponse;
import com.akesha.realestate.media.entity.MediaType;
import com.akesha.realestate.media.service.PropertyMediaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class MediaController {
    private final PropertyMediaService media;

    public MediaController(PropertyMediaService media) {
        this.media = media;
    }

    @PostMapping("/media/upload-auth")
    public UploadAuthorizationResponse uploadAuthorization(@Valid @RequestBody UploadAuthorizationRequest request) {
        return media.authorize(request);
    }

    @PostMapping("/properties/{propertyId}/media/{mediaType}")
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyMediaResponse register(@PathVariable Long propertyId, @PathVariable MediaType mediaType,
                                          @Valid @RequestBody RegisterMediaRequest request) {
        return media.register(propertyId, mediaType, request);
    }

    @PutMapping("/media/{mediaType}/{mediaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void update(@PathVariable MediaType mediaType, @PathVariable Long mediaId,
                       @Valid @RequestBody UpdateMediaRequest request) {
        media.update(mediaId, mediaType, request);
    }

    @DeleteMapping("/media/{mediaType}/{mediaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable MediaType mediaType, @PathVariable Long mediaId) {
        media.delete(mediaId, mediaType);
    }

    @org.springframework.web.bind.annotation.GetMapping("/media/usage")
    public MediaUsageResponse usage() {
        return media.usage();
    }
}
