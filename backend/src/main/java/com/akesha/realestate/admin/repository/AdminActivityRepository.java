package com.akesha.realestate.admin.repository;

import com.akesha.realestate.admin.entity.AdminActivity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActivityRepository extends JpaRepository<AdminActivity, Long> {
    List<AdminActivity> findTop10ByOrderByCreatedAtDesc();
}
