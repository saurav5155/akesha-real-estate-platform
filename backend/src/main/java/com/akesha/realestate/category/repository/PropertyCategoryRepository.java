package com.akesha.realestate.category.repository;

import com.akesha.realestate.category.entity.PropertyCategory;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyCategoryRepository extends JpaRepository<PropertyCategory, Long> {
    List<PropertyCategory> findAllByActiveTrueOrderByNameAsc();
    Optional<PropertyCategory> findBySlugAndActiveTrue(String slug);
    boolean existsBySlug(String slug);
    long countByActiveTrue();
}
