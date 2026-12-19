package com.akesha.realestate.admin.service;

import com.akesha.realestate.admin.dto.AdminActivityResponse;
import com.akesha.realestate.admin.entity.AdminActivity;
import com.akesha.realestate.admin.repository.AdminActivityRepository;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AdminActivityService {
    private final AdminActivityRepository activities;

    public AdminActivityService(AdminActivityRepository activities) { this.activities = activities; }

    public void record(String action, String entityType, Long entityId, String summary) {
        Authentication current = SecurityContextHolder.getContext().getAuthentication();
        String actor = current == null || !current.isAuthenticated() || "anonymousUser".equals(current.getName())
                ? null : current.getName();
        activities.save(new AdminActivity(actor, action, entityType, entityId, summary));
    }

    public List<AdminActivityResponse> recent() {
        return activities.findTop10ByOrderByCreatedAtDesc().stream().map(AdminActivityResponse::from).toList();
    }
}
