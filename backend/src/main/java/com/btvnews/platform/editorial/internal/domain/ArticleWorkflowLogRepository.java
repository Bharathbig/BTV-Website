package com.btvnews.platform.editorial.internal.domain;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArticleWorkflowLogRepository extends JpaRepository<ArticleWorkflowLog, Long> {

    List<ArticleWorkflowLog> findByArticleIdOrderByCreatedAtDesc(Long articleId);

    List<ArticleWorkflowLog> findByArticleIdOrderByCreatedAtAsc(Long articleId);
}
