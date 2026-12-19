package com.akesha.realestate.media.provider;

import com.akesha.realestate.common.exception.ConflictException;
import com.akesha.realestate.media.service.MediaStorageService;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import com.fasterxml.jackson.databind.JsonNode;

@Service
public class ImageKitMediaStorageService implements MediaStorageService {
    private final RestClient imageKitApi;
    private final String publicKey;
    private final String privateKey;
    private final String urlEndpoint;
    private final long authTtlSeconds;

    public ImageKitMediaStorageService(RestClient.Builder builder,
            @Value("${imagekit.public-key:}") String publicKey,
            @Value("${imagekit.private-key:}") String privateKey,
            @Value("${imagekit.url-endpoint:}") String urlEndpoint,
            @Value("${imagekit.upload.authorization-ttl-seconds:600}") long authTtlSeconds) {
        this.publicKey = publicKey;
        this.privateKey = privateKey;
        this.urlEndpoint = urlEndpoint == null ? "" : urlEndpoint.replaceAll("/+$", "");
        this.authTtlSeconds = Math.min(3600, Math.max(60, authTtlSeconds));
        this.imageKitApi = builder.baseUrl("https://api.imagekit.io")
                .defaultHeaders(headers -> headers.setBasicAuth(privateKey, ""))
                .build();
    }

    @Override
    public UploadAuthorization generateUploadAuthorization() {
        ensureConfigured();
        String token = UUID.randomUUID().toString();
        long expire = System.currentTimeMillis() / 1000 + authTtlSeconds;
        return new UploadAuthorization(publicKey, token, expire, sign(token + expire),
                "https://upload.imagekit.io/api/v1/files/upload");
    }

    @Override
    public VerifiedMediaAsset verifyUploadedAsset(String fileId) {
        ensureConfigured();
        try {
            JsonNode json = imageKitApi.get().uri("/v1/files/{fileId}/details", fileId)
                    .retrieve().body(JsonNode.class);
            if (json == null) throw new ConflictException("ImageKit returned no asset details");
            String url = text(json, "url");
            String fileType = text(json, "fileType");
            String thumbnail = text(json, "thumbnailUrl", "thumbnail");
            if (thumbnail == null && "video".equalsIgnoreCase(fileType) && url != null) {
                thumbnail = videoPoster(url);
            }
            return new VerifiedMediaAsset(text(json, "fileId"), text(json, "filePath"),
                    url, thumbnail,
                    text(json, "name"), text(json, "mime", "mimeType"),
                    number(json, "size", 0), nullableInt(json, "width"), nullableInt(json, "height"),
                    nullableInt(json, "duration"), fileType);
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                throw new ConflictException("Uploaded asset was not found in ImageKit");
            }
            throw new ResponseStatusException(HttpStatusCode.valueOf(502),
                    "ImageKit asset verification failed");
        }
    }

    @Override
    public void deleteAsset(String fileId) {
        ensureConfigured();
        try {
            imageKitApi.delete().uri("/v1/files/{fileId}", fileId).retrieve().toBodilessEntity();
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() != 404) {
                throw new ResponseStatusException(HttpStatusCode.valueOf(502), "ImageKit asset deletion failed");
            }
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(privateKey.getBytes(StandardCharsets.UTF_8), "HmacSHA1"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("ImageKit upload authorization could not be generated");
        }
    }

    private void ensureConfigured() {
        if (publicKey.isBlank() || privateKey.isBlank() || urlEndpoint.isBlank()) {
            throw new ResponseStatusException(HttpStatusCode.valueOf(503), "ImageKit is not configured on the backend");
        }
    }

    private static String text(JsonNode node, String... names) {
        for (String name : names) {
            JsonNode value = node.get(name);
            if (value != null && value.isTextual() && !value.asText().isBlank()) return value.asText();
        }
        return null;
    }

    private static long number(JsonNode node, String name, long fallback) {
        JsonNode value = node.get(name);
        return value != null && value.canConvertToLong() ? value.asLong() : fallback;
    }

    private static Integer nullableInt(JsonNode node, String name) {
        JsonNode value = node.get(name);
        return value != null && value.canConvertToInt() ? value.asInt() : null;
    }

    private static String videoPoster(String videoUrl) {
        int queryStart = videoUrl.indexOf('?');
        String path = queryStart >= 0 ? videoUrl.substring(0, queryStart) : videoUrl;
        String query = queryStart >= 0 ? videoUrl.substring(queryStart + 1) + "&" : "";
        return path + "/ik-thumbnail.jpg?" + query + "tr=so-1,w-960,f-jpg";
    }
}
