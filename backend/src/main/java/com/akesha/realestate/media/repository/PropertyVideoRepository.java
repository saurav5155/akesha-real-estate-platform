package com.akesha.realestate.media.repository;

import com.akesha.realestate.media.entity.PropertyVideo;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyVideoRepository extends JpaRepository<PropertyVideo, Long> {
    List<PropertyVideo> findAllByPropertyIdOrderByDisplayOrderAsc(Long propertyId);
    long countByPropertyId(Long propertyId);
    boolean existsByImageKitFileId(String imageKitFileId);
    void deleteAllByPropertyId(Long propertyId);
    @Query("select coalesce(sum(v.fileSize), 0) from PropertyVideo v")
    long sumAllFileSizes();
}
