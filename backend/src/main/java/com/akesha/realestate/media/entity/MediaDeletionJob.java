package com.akesha.realestate.media.entity;

import com.akesha.realestate.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "media_deletion_job")
public class MediaDeletionJob extends BaseEntity {
    @Column(name = "provider_file_id", nullable = false, unique = true, length = 150)
    private String providerFileId;

    @Column(name = "attempts", nullable = false)
    private int attempts;

    @Column(name = "next_attempt_at", nullable = false)
    private Instant nextAttemptAt;

    @Column(name = "last_error", length = 1000)
    private String lastError;

    protected MediaDeletionJob() {}

    public MediaDeletionJob(String providerFileId) {
        this.providerFileId = providerFileId;
        this.nextAttemptAt = Instant.now();
    }

    public void failed(String error) {
        attempts++;
        long delayMinutes = Math.min(1440, 1L << Math.min(attempts, 10));
        nextAttemptAt = Instant.now().plusSeconds(delayMinutes * 60);
        lastError = error == null ? "Provider deletion failed" : error.substring(0, Math.min(1000, error.length()));
    }

    public String getProviderFileId() { return providerFileId; }
}
