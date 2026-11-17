package com.btvnews.platform.publishing.dto;

import java.time.Instant;
import java.util.UUID;

public record PublicArticleDetailDto(
        Long id,
        String slug,
        String title,
        String summary,
        String sanitizedContent,
        UUID coverImageId,
        String coverImageUrl,
        String languageCode,
        String authorName,
        String editorName,
        String localityName,
        String localityNameTe,
        String localitySlug,
        String categoryName,
        String categoryNameTe,
        String categorySlug,
        boolean breaking,
        Instant publishedAt,
        Instant updatedAt
) {
    public PublicArticleDetailDto {
        if (coverImageUrl == null && coverImageId != null) {
            coverImageUrl = "/api/v1/public/images/" + coverImageId;
        }
    }
}
