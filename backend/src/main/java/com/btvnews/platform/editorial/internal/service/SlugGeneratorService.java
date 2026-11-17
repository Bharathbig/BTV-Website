package com.btvnews.platform.editorial.internal.service;

import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.UUID;

@Service
public class SlugGeneratorService {

    public String generateSlug(String title) {
        if (title == null || title.isBlank()) {
            return generateFallbackSlug();
        }

        String normalized = title.trim().toLowerCase(Locale.ROOT);
        // Retain Unicode letters, combining marks (vital for Telugu vowels & virama), and digits
        String slug = normalized.replaceAll("[^\\p{L}\\p{M}\\p{N}]+", "-");
        // Strip leading and trailing hyphens
        slug = slug.replaceAll("^-+|-+$", "");

        if (slug.isBlank()) {
            return generateFallbackSlug();
        }

        // Keep maximum length within 180 chars
        if (slug.length() > 180) {
            slug = slug.substring(0, 180).replaceAll("-+$", "");
        }

        return slug;
    }

    public String generateFallbackSlug() {
        return "news-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
