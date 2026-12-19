package com.akesha.realestate.media.dto;

import java.util.List;

public record PropertyMediaResponse(List<PropertyImageResponse> images, List<PropertyVideoResponse> videos) {}
