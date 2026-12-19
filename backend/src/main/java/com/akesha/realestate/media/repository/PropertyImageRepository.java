package com.akesha.realestate.media.repository;

import com.akesha.realestate.media.entity.PropertyImage;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyImageRepository extends JpaRepository<PropertyImage, Long> {
    List<PropertyImage> findAllByPropertyIdOrderByDisplayOrderAsc(Long propertyId);
    long countByPropertyId(Long propertyId);
    boolean existsByImageKitFileId(String imageKitFileId);
    void deleteAllByPropertyId(Long propertyId);
    @Query("select coalesce(sum(i.fileSize), 0) from PropertyImage i")
    long sumAllFileSizes();
}
