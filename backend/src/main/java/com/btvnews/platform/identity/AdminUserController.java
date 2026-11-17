package com.btvnews.platform.identity;

import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/users")
@Tag(name = "Admin User Management", description = "Admin endpoints for managing platform users and assigning roles")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminUserController {

    private final UserRepository userRepository;

    public AdminUserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    @Operation(summary = "List all registered users")
    public List<UserSummaryDto> getAllUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(UserSummaryDto::fromEntity)
                .toList();
    }

    @PatchMapping("/{id}/role")
    @Operation(summary = "Assign role to a user (ROLE_USER, ROLE_REPORTER, ROLE_EDITOR, ROLE_ADMIN)")
    public UserSummaryDto updateUserRole(@PathVariable("id") Long id,
                                         @Valid @RequestBody UpdateUserRoleRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setRole(request.role());
        user.setUpdatedAt(Instant.now());
        User updated = userRepository.save(user);

        return UserSummaryDto.fromEntity(updated);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Activate or deactivate a user account")
    public UserSummaryDto updateUserStatus(@PathVariable("id") Long id,
                                           @Valid @RequestBody UpdateUserStatusRequest request,
                                           org.springframework.security.core.Authentication authentication) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (authentication != null && authentication.getName().equalsIgnoreCase(user.getEmail()) && Boolean.FALSE.equals(request.active())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "You cannot deactivate your own admin account.");
        }

        user.setActive(request.active());
        user.setUpdatedAt(Instant.now());
        User updated = userRepository.save(user);

        return UserSummaryDto.fromEntity(updated);
    }
}
