package com.btvnews.platform.editorial.internal.domain;

import com.btvnews.platform.shared.exception.InvalidWorkflowTransitionException;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;

public enum ArticleStatus {
    DRAFT,
    PENDING_REVIEW,
    IN_REVIEW,
    CHANGES_REQUESTED,
    PUBLISHED,
    ARCHIVED;

    public Set<ArticleStatus> allowedTransitions() {
        return switch (this) {
            case DRAFT -> EnumSet.of(PENDING_REVIEW);
            case PENDING_REVIEW -> EnumSet.of(IN_REVIEW, DRAFT);
            case IN_REVIEW -> EnumSet.of(PUBLISHED, CHANGES_REQUESTED, PENDING_REVIEW);
            case CHANGES_REQUESTED -> EnumSet.of(DRAFT, PENDING_REVIEW);
            case PUBLISHED -> EnumSet.of(ARCHIVED);
            case ARCHIVED -> Collections.emptySet();
        };
    }

    public boolean canTransitionTo(ArticleStatus target) {
        return target != null && allowedTransitions().contains(target);
    }

    public void validateTransitionTo(ArticleStatus target) {
        if (!canTransitionTo(target)) {
            throw new InvalidWorkflowTransitionException(
                    "Invalid workflow transition: cannot transition article from " + this + " to " + target
            );
        }
    }
}
