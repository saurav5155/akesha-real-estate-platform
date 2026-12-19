package com.akesha.realestate.property.repository;

import com.akesha.realestate.property.entity.Property;
import com.akesha.realestate.property.entity.PropertyAvailability;
import com.akesha.realestate.property.entity.PropertyPublicationStatus;
import java.util.Optional;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    Page<Property> findAllByDemoFalseAndCategorySlugAndAvailabilityStatusAndPublicationStatus(String slug, PropertyAvailability status, PropertyPublicationStatus publicationStatus, Pageable pageable);
    Page<Property> findAllByAvailabilityStatus(PropertyAvailability status, Pageable pageable);
    Page<Property> findAllByAvailabilityStatusAndCategoryActiveTrue(PropertyAvailability status, Pageable pageable);
    Page<Property> findAllByDemoFalseAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(PropertyAvailability status, PropertyPublicationStatus publicationStatus, Pageable pageable);
    Page<Property> findAllByFeaturedTrueAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(PropertyAvailability status, PropertyPublicationStatus publicationStatus, Pageable pageable);
    Page<Property> findAllByDemoFalseAndFeaturedTrueAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(PropertyAvailability status, PropertyPublicationStatus publicationStatus, Pageable pageable);
    Page<Property> findAllByCategorySlug(String slug, Pageable pageable);
    Optional<Property> findBySlugAndAvailabilityStatus(String slug, PropertyAvailability status);
    Optional<Property> findBySlugAndDemoFalseAndAvailabilityStatusAndCategoryActiveTrueAndPublicationStatus(String slug, PropertyAvailability status, PropertyPublicationStatus publicationStatus);
    boolean existsBySlug(String slug);
    long countByCategoryId(Long categoryId);
    long countByCategoryIdAndDemoFalseAndAvailabilityStatus(Long categoryId, PropertyAvailability status);
    long countByCategoryIdAndDemoFalseAndAvailabilityStatusAndPublicationStatus(Long categoryId, PropertyAvailability status, PropertyPublicationStatus publicationStatus);
    long countByFeaturedTrue();
    long countByDemoFalse();
    long countByDemoFalseAndFeaturedTrue();
    long countByDemoFalseAndPublicationStatus(PropertyPublicationStatus status);
    Page<Property> findAllByDemoFalseAndPublicationStatus(PropertyPublicationStatus status, Pageable pageable);
    Page<Property> findAllByDemoFalse(Pageable pageable);
    Page<Property> findAllByPublicationStatus(PropertyPublicationStatus status, Pageable pageable);
    List<Property> findTop5ByOrderByUpdatedAtDesc();
}
