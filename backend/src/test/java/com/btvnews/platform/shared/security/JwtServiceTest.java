package com.btvnews.platform.shared.security;

import com.btvnews.platform.shared.config.AppProperties;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        AppProperties.Jwt jwtProp = new AppProperties.Jwt(
                "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970",
                3600000L
        );
        AppProperties.Cors corsProp = new AppProperties.Cors(List.of("http://localhost:5173"));
        AppProperties appProperties = new AppProperties(jwtProp, corsProp);
        jwtService = new JwtService(appProperties);
    }

    @Test
    @DisplayName("Should generate valid token and extract claims correctly")
    void shouldGenerateAndExtractClaims() {
        UUID publicId = UUID.randomUUID();
        CustomUserDetails userDetails = new CustomUserDetails(
                10L, publicId, "editor@btvnews.com", "Anitha Devi", "ROLE_EDITOR", 2L, "hash"
        );

        String token = jwtService.generateToken(userDetails);
        assertThat(token).isNotBlank();

        assertThat(jwtService.isTokenValid(token)).isTrue();
        assertThat(jwtService.extractUsername(token)).isEqualTo("editor@btvnews.com");

        Claims claims = jwtService.parseClaims(token);
        assertThat(claims.get("role")).isEqualTo("ROLE_EDITOR");
        assertThat(claims.get("fullName")).isEqualTo("Anitha Devi");
        assertThat(claims.get("assignedLocalityId", Long.class)).isEqualTo(2L);
    }

    @Test
    @DisplayName("Should return false for invalid token")
    void shouldReturnFalseForInvalidToken() {
        assertThat(jwtService.isTokenValid("invalid.jwt.token")).isFalse();
    }
}
