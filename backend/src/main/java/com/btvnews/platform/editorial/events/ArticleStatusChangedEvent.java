package com.btvnews.platform.editorial.events;

public record ArticleStatusChangedEvent(
        Long articleId,
        String title,
        Long targetUserId,
        String newStatus,
        String comments
) {
}
