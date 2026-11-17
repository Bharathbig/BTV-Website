package com.btvnews.platform.identity;

public record AuthResponse(
        String token,
        String email,
        String fullName,
        String role,
        Long assignedLocalityId
) {
}
