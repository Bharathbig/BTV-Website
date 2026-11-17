package com.btvnews.platform.identity;

import java.time.Instant;
import java.util.UUID;

public record UserSummaryDto(
        Long id,
        UUID publicId,
        String email,
        String fullName,
        String role,
        Long assignedLocalityId,
        boolean active,
        Instant createdAt
) {
    public static UserSummaryDto fromEntity(User user) {
        return new UserSummaryDto(
                user.getId(),
                user.getPublicId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getAssignedLocalityId(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
