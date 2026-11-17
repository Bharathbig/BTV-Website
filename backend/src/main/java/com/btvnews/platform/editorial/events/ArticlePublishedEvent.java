package com.btvnews.platform.editorial.events;

import java.time.Instant;

public record ArticlePublishedEvent(
        Long articleId,
        String slug,
        Long localityId,
        Long categoryId,
        Long authorId,
        Instant publishedAt
) {
}
