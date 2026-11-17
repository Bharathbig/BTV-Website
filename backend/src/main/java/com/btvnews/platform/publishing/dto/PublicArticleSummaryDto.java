package com.btvnews.platform.publishing.dto;

import java.time.Instant;
import java.util.UUID;

public record PublicArticleSummaryDto(
        Long id,
        String slug,
        String title,
        String summary,
        UUID coverImageId,
        String coverImageUrl,
        String languageCode,
        String authorName,
        String localityName,
        String localityNameTe,
        String localitySlug,
        String categoryName,
        String categoryNameTe,
        String categorySlug,
        boolean breaking,
        Instant publishedAt
) {
    public PublicArticleSummaryDto {
        if (coverImageUrl == null && coverImageId != null) {
            coverImageUrl = "/api/v1/public/images/" + coverImageId;
        }
    }
}
