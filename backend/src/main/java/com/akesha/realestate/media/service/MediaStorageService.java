package com.akesha.realestate.media.service;

import com.akesha.realestate.media.provider.VerifiedMediaAsset;

public interface MediaStorageService {
    UploadAuthorization generateUploadAuthorization();
    VerifiedMediaAsset verifyUploadedAsset(String fileId);
    void deleteAsset(String fileId);

    record UploadAuthorization(String publicKey, String token, long expire, String signature,
                                String uploadEndpoint) {}
}
