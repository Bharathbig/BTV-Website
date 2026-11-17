package com.btvnews.platform.editorial.internal.dto;

import com.btvnews.platform.editorial.internal.domain.ArticleWorkflowLog;

import java.time.Instant;

public record WorkflowLogDto(
        Long id,
        Long articleId,
        Long actorId,
        String actorName,
        String fromStatus,
        String toStatus,
        String actionType,
        String comments,
        Instant createdAt
) {
    public static WorkflowLogDto fromEntity(ArticleWorkflowLog log) {
        return new WorkflowLogDto(
                log.getId(),
                log.getArticleId(),
                log.getActorId(),
                null,
                log.getFromStatus(),
                log.getToStatus(),
                log.getActionType(),
                log.getComments(),
                log.getCreatedAt()
        );
    }
}
