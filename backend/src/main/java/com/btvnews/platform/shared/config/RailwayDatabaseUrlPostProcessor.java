package com.btvnews.platform.shared.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.util.HashMap;
import java.util.Map;

/**
 * Converts Railway's DATABASE_URL and REDIS_URL to individual Spring datasource and Redis properties.
 */
public class RailwayDatabaseUrlPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        Map<String, Object> props = new HashMap<>();

        String databaseUrl = environment.getProperty("DATABASE_URL");
        if (databaseUrl != null && !databaseUrl.isBlank()) {
            // Railway format: postgresql://user:pass@host:port/dbname
            String jdbcUrl = databaseUrl.replace("postgresql://", "jdbc:postgresql://");
            props.put("spring.datasource.url", jdbcUrl);
            props.put("spring.flyway.url", jdbcUrl);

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
        }

        String redisUrl = environment.getProperty("REDIS_URL");
        if (redisUrl != null && !redisUrl.isBlank()) {
            try {
                URI uri = URI.create(redisUrl);
                if (uri.getHost() != null) {
                    props.put("spring.data.redis.host", uri.getHost());
                }
                if (uri.getPort() != -1) {
                    props.put("spring.data.redis.port", uri.getPort());
                }
                if (uri.getUserInfo() != null) {
                    String[] userPass = uri.getUserInfo().split(":", 2);
                    if (userPass.length == 2 && !userPass[1].isBlank()) {
                        props.put("spring.data.redis.password", userPass[1]);
                    }
                }
            } catch (Exception ignored) {
                // Ignore parsing errors and let standard properties handle it
            }
        }

        if (!props.isEmpty()) {
            environment.getPropertySources().addFirst(
                    new MapPropertySource("railwayProperties", props));
        }
    }
}
