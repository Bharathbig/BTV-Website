package com.btvnews.platform.shared.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.util.HashMap;
import java.util.Map;

/**
 * Converts Railway's DATABASE_URL (postgresql://user:pass@host:port/db)
 * to individual Spring datasource properties.
 */
public class RailwayDatabaseUrlPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String databaseUrl = environment.getProperty("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }

        // Railway format: postgresql://user:pass@host:port/dbname
        // Convert to JDBC format
        String jdbcUrl = databaseUrl.replace("postgresql://", "jdbc:postgresql://");

        // Also parse individual components for Flyway
        Map<String, Object> props = new HashMap<>();
        props.put("spring.datasource.url", jdbcUrl);
        props.put("spring.flyway.url", jdbcUrl);

        // Parse user:pass@host:port/db out of the URL for datasource credentials
        try {
            String withoutScheme = databaseUrl.replace("postgresql://", "");
            String userInfo = withoutScheme.substring(0, withoutScheme.indexOf('@'));
            String[] userPass = userInfo.split(":", 2);
            if (userPass.length == 2) {
                props.put("spring.datasource.username", userPass[0]);
                props.put("spring.datasource.password", userPass[1]);
                props.put("spring.flyway.user", userPass[0]);
                props.put("spring.flyway.password", userPass[1]);
            }
        } catch (Exception ignored) {
            // If parsing fails, leave individual DB_USER/DB_PASSWORD vars to handle it
        }

        environment.getPropertySources().addFirst(
                new MapPropertySource("railwayDatabaseUrl", props));
    }
}
