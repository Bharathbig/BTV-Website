package com.btvnews.platform.editorial.internal.domain;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.Optional;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    Optional<Article> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @Query("SELECT a FROM Article a WHERE a.author.id = :authorId " +
            "AND (:status IS NULL OR a.status = :status)")
    Page<Article> findReporterArticles(@Param("authorId") Long authorId,
                                       @Param("status") ArticleStatus status,
                                       Pageable pageable);

    @Query("SELECT a FROM Article a WHERE a.status IN :statuses " +
            "AND (:localityId IS NULL OR a.locality.id = :localityId)")
    Page<Article> findEditorQueue(@Param("statuses") Collection<ArticleStatus> statuses,
                                  @Param("localityId") Long localityId,
                                  Pageable pageable);
}
