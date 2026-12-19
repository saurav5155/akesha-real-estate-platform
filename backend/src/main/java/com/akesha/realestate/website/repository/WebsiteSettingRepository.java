package com.akesha.realestate.website.repository;

import com.akesha.realestate.website.entity.WebsiteSetting;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WebsiteSettingRepository extends JpaRepository<WebsiteSetting, Long> {
    List<WebsiteSetting> findAllByKeyStartingWithOrderByKeyAsc(String prefix);
    Optional<WebsiteSetting> findByKey(String key);
}
