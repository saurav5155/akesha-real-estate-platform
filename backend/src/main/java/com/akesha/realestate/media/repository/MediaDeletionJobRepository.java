package com.akesha.realestate.media.repository;

import com.akesha.realestate.media.entity.MediaDeletionJob;
import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaDeletionJobRepository extends JpaRepository<MediaDeletionJob, Long> {
    List<MediaDeletionJob> findTop50ByNextAttemptAtBeforeOrderByCreatedAtAsc(Instant now);
    boolean existsByProviderFileId(String providerFileId);
}
