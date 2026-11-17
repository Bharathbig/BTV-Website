package com.btvnews.platform.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.ConstructorBinding;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Jwt jwt;
    private final Cors cors;

    public AppProperties(Jwt jwt, Cors cors) {
        this.jwt = jwt;
        this.cors = cors;
    }

    public Jwt getJwt() { return jwt; }
    public Cors getCors() { return cors; }

    public record Jwt(String secret, long expirationMs) {}

    public record Cors(List<String> allowedOrigins) {}
}
