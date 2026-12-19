package com.akesha.realestate.media.provider;

import java.nio.charset.StandardCharsets;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ImageKitMediaStorageServiceTest {
    @Test
    void createsShortLivedSignedUploadAuthorization() throws Exception {
        String privateKey = "private-test-key";
        var service = new ImageKitMediaStorageService(RestClient.builder(), "public-test-key", privateKey,
                "https://ik.imagekit.io/test", 600);

        var authorization = service.generateUploadAuthorization();
        var mac = Mac.getInstance("HmacSHA1");
        mac.init(new SecretKeySpec(privateKey.getBytes(StandardCharsets.UTF_8), "HmacSHA1"));
        String expected = java.util.HexFormat.of().formatHex(mac.doFinal(
                (authorization.token() + authorization.expire()).getBytes(StandardCharsets.UTF_8)));

        assertEquals("public-test-key", authorization.publicKey());
        assertEquals(expected, authorization.signature());
        assertTrue(authorization.expire() > System.currentTimeMillis() / 1000);
        assertEquals("https://upload.imagekit.io/api/v1/files/upload", authorization.uploadEndpoint());
    }

    @Test
    void refusesGeneratingAuthorizationWithoutBackendCredentials() {
        var service = new ImageKitMediaStorageService(RestClient.builder(), "", "", "", 600);

        var error = assertThrows(ResponseStatusException.class, service::generateUploadAuthorization);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatusCode());
        assertTrue(error.getReason().contains("ImageKit is not configured"));
    }
}
