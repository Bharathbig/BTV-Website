package com.btvnews.platform.shared.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public class CustomUserDetails implements UserDetails {

    private final Long id;
    private final UUID publicId;
    private final String email;
    private final String fullName;
    private final String role;
    private final Long assignedLocalityId;
    private final String passwordHash;
    private final boolean active;

    public CustomUserDetails(Long id, UUID publicId, String email, String fullName,
                             String role, Long assignedLocalityId, String passwordHash) {
        this(id, publicId, email, fullName, role, assignedLocalityId, passwordHash, true);
    }

    public CustomUserDetails(Long id, UUID publicId, String email, String fullName,
                             String role, Long assignedLocalityId, String passwordHash, boolean active) {
        this.id = id;
        this.publicId = publicId;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.assignedLocalityId = assignedLocalityId;
        this.passwordHash = passwordHash;
        this.active = active;
    }

    public Long getId() { return id; }
    public UUID getPublicId() { return publicId; }
    public String getFullName() { return fullName; }
    public String getRole() { return role; }
    public Long getAssignedLocalityId() { return assignedLocalityId; }
    public boolean isActive() { return active; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(role));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return email; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return active; }
}
