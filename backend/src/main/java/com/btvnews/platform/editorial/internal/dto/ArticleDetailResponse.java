package com.btvnews.platform.editorial.internal.dto;

import com.btvnews.platform.editorial.internal.domain.Article;
import com.btvnews.platform.editorial.internal.domain.ArticleStatus;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

public record ArticleDetailResponse(
        Long id,
        String slug,
        String title,
        String summary,
        String sanitizedContent,
        UUID coverImageId,
        String coverImageUrl,
        String languageCode,
        Long authorId,
        String authorName,
        Long assignedEditorId,
        String assignedEditorName,
        Long localityId,
        String localityName,
        Long categoryId,
        String categoryName,
        ArticleStatus status,
        boolean breaking,
        String rejectionReason,
        Long version,
        Instant submittedAt,
        Instant publishedAt,
        Instant createdAt,
        Instant updatedAt,
        List<WorkflowLogDto> workflowLogs
) {
    public static ArticleDetailResponse fromEntity(Article article, List<WorkflowLogDto> logs) {
        return new ArticleDetailResponse(
                article.getId(),
                article.getSlug(),
                article.getTitle(),
                article.getSummary(),
                article.getSanitizedContent(),
                article.getCoverImageId(),
                article.getCoverImageUrl(),
                article.getLanguageCode(),
                article.getAuthor() != null ? article.getAuthor().getId() : null,
                article.getAuthor() != null ? article.getAuthor().getFullName() : null,
                article.getAssignedEditor() != null ? article.getAssignedEditor().getId() : null,
                article.getAssignedEditor() != null ? article.getAssignedEditor().getFullName() : null,
                article.getLocality() != null ? article.getLocality().getId() : null,
                article.getLocality() != null ? article.getLocality().getName() : null,
                article.getCategory() != null ? article.getCategory().getId() : null,
                article.getCategory() != null ? article.getCategory().getName() : null,
                article.getStatus(),
                article.isBreaking(),
                article.getRejectionReason(),
                article.getVersion(),
                article.getSubmittedAt(),
                article.getPublishedAt(),
                article.getCreatedAt(),
                article.getUpdatedAt(),
                logs != null ? logs : Collections.emptyList()
        );
    }
}
