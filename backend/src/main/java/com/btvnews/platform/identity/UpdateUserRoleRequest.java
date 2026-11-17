package com.btvnews.platform.identity;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateUserRoleRequest(
        @NotBlank(message = "Role is required")
        @Pattern(regexp = "ROLE_USER|ROLE_REPORTER|ROLE_EDITOR|ROLE_ADMIN",
                 message = "Role must be one of: ROLE_USER, ROLE_REPORTER, ROLE_EDITOR, ROLE_ADMIN")
        String role
) {
}
