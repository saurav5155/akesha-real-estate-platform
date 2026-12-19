package com.akesha.realestate.admin.dto;

import com.akesha.realestate.admin.entity.AdminActivity;
import java.time.Instant;

public record AdminActivityResponse(Long id, String actorUsername, String action, String entityType,
                                    Long entityId, String summary, Instant createdAt) {
    public static AdminActivityResponse from(AdminActivity activity) {
        return new AdminActivityResponse(activity.getId(), activity.getActorUsername(), activity.getAction(),
                activity.getEntityType(), activity.getEntityId(), activity.getSummary(), activity.getCreatedAt());
    }
}
