package com.btvnews.platform.publishing;

import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class PublicArticleQueryRepository {

    private final NamedParameterJdbcTemplate jdbcTemplate;

    public PublicArticleQueryRepository(NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public PagedResponse<PublicArticleSummaryDto> findFeed(
            String localitySlug,
            String categorySlug,
            String languageCode,
            String searchQuery,
            Boolean breaking,
            int page,
            int size
    ) {
        int effectiveSize = (size <= 0) ? 12 : size;
        int effectivePage = Math.max(0, page);
        int offset = effectivePage * effectiveSize;

        StringBuilder whereClause = new StringBuilder(" WHERE a.status = 'PUBLISHED'");
        MapSqlParameterSource params = new MapSqlParameterSource();

        if (localitySlug != null && !localitySlug.isBlank()) {
            whereClause.append(" AND (l.slug = :localitySlug OR LOWER(REPLACE(l.state, ' ', '-')) = LOWER(:localitySlug))");
            params.addValue("localitySlug", localitySlug.trim());
        }

        if (categorySlug != null && !categorySlug.isBlank()) {
            whereClause.append(" AND c.slug = :categorySlug");
            params.addValue("categorySlug", categorySlug.trim());
        }

        if (languageCode != null && !languageCode.isBlank()) {
            whereClause.append(" AND a.language_code = :languageCode");
            params.addValue("languageCode", languageCode.trim());
        }

        if (breaking != null) {
            whereClause.append(" AND a.is_breaking = :breaking");
            params.addValue("breaking", breaking);
        }

        if (searchQuery != null && !searchQuery.isBlank()) {
            whereClause.append(" AND (a.search_vector @@ plainto_tsquery('simple', :searchQuery) OR a.title ILIKE CONCAT('%', :searchQuery, '%'))");
            params.addValue("searchQuery", searchQuery.trim());
        }

        String countSql = "SELECT COUNT(*) FROM articles a " +
                "JOIN localities l ON a.locality_id = l.id " +
                "JOIN categories c ON a.category_id = c.id " +
                whereClause;

        Long totalCount = jdbcTemplate.queryForObject(countSql, params, Long.class);
        long totalElements = (totalCount != null) ? totalCount : 0L;

        String selectSql = "SELECT " +
                "a.id, " +
                "a.slug, " +
                "a.title, " +
                "a.summary, " +
                "a.cover_image_id, " +
                "a.language_code, " +
                "u.full_name AS author_name, " +
                "l.name AS locality_name, " +
                "l.name_te AS locality_name_te, " +
                "l.slug AS locality_slug, " +
                "c.name AS category_name, " +
                "c.name_te AS category_name_te, " +
                "c.slug AS category_slug, " +
                "a.is_breaking, " +
                "a.published_at " +
                "FROM articles a " +
                "JOIN users u ON a.author_id = u.id " +
                "JOIN localities l ON a.locality_id = l.id " +
                "JOIN categories c ON a.category_id = c.id " +
                whereClause + " " +
                "ORDER BY a.published_at DESC, a.id DESC " +
                "LIMIT :limit OFFSET :offset";

        params.addValue("limit", effectiveSize);
        params.addValue("offset", offset);

        List<PublicArticleSummaryDto> content = jdbcTemplate.query(
                selectSql,
                params,
                new PublicArticleSummaryRowMapper()
        );

        return PagedResponse.of(content, effectivePage, effectiveSize, totalElements);
    }

    public Optional<PublicArticleDetailDto> findDetailBySlug(String slug) {
        String sql = "SELECT " +
                "a.id, " +
                "a.slug, " +
                "a.title, " +
                "a.summary, " +
                "a.sanitized_content, " +
                "a.cover_image_id, " +
                "a.language_code, " +
                "u_author.full_name AS author_name, " +
                "u_editor.full_name AS editor_name, " +
                "l.name AS locality_name, " +
                "l.name_te AS locality_name_te, " +
                "l.slug AS locality_slug, " +
                "c.name AS category_name, " +
                "c.name_te AS category_name_te, " +
                "c.slug AS category_slug, " +
                "a.is_breaking, " +
                "a.published_at, " +
                "a.updated_at " +
                "FROM articles a " +
                "JOIN users u_author ON a.author_id = u_author.id " +
                "LEFT JOIN users u_editor ON a.assigned_editor_id = u_editor.id " +
                "JOIN localities l ON a.locality_id = l.id " +
                "JOIN categories c ON a.category_id = c.id " +
                "WHERE a.status = 'PUBLISHED' AND (a.slug = :slug OR a.slug LIKE CONCAT('%-', :slug))";

        MapSqlParameterSource params = new MapSqlParameterSource("slug", slug);

        List<PublicArticleDetailDto> results = jdbcTemplate.query(
                sql,
                params,
                new PublicArticleDetailRowMapper()
        );

        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }

    private static class PublicArticleSummaryRowMapper implements RowMapper<PublicArticleSummaryDto> {
        @Override
        public PublicArticleSummaryDto mapRow(ResultSet rs, int rowNum) throws SQLException {
            Long id = rs.getLong("id");
            String slug = rs.getString("slug");
            String title = rs.getString("title");
            String summary = rs.getString("summary");

            Object rawCoverId = rs.getObject("cover_image_id");
            UUID coverImageId = null;
            if (rawCoverId instanceof UUID uuid) {
                coverImageId = uuid;
            } else if (rawCoverId instanceof String str && !str.isBlank()) {
                coverImageId = UUID.fromString(str);
            }

            String coverImageUrl = (coverImageId != null) ? "/api/v1/public/images/" + coverImageId : null;
            String languageCode = rs.getString("language_code");
            String authorName = rs.getString("author_name");
            String localityName = rs.getString("locality_name");
            String localityNameTe = rs.getString("locality_name_te");
            String localitySlug = rs.getString("locality_slug");
            String categoryName = rs.getString("category_name");
            String categoryNameTe = rs.getString("category_name_te");
            String categorySlug = rs.getString("category_slug");
            boolean breaking = rs.getBoolean("is_breaking");
            Timestamp pubTs = rs.getTimestamp("published_at");
            Instant publishedAt = (pubTs != null) ? pubTs.toInstant() : null;

            return new PublicArticleSummaryDto(
                    id,
                    slug,
                    title,
                    summary,
                    coverImageId,
                    coverImageUrl,
                    languageCode,
                    authorName,
                    localityName,
                    localityNameTe,
                    localitySlug,
                    categoryName,
                    categoryNameTe,
                    categorySlug,
                    breaking,
                    publishedAt
            );
        }
    }

    private static class PublicArticleDetailRowMapper implements RowMapper<PublicArticleDetailDto> {
        @Override
        public PublicArticleDetailDto mapRow(ResultSet rs, int rowNum) throws SQLException {
            Long id = rs.getLong("id");
            String slug = rs.getString("slug");
            String title = rs.getString("title");
            String summary = rs.getString("summary");
            String sanitizedContent = rs.getString("sanitized_content");

            Object rawCoverId = rs.getObject("cover_image_id");
            UUID coverImageId = null;
            if (rawCoverId instanceof UUID uuid) {
                coverImageId = uuid;
            } else if (rawCoverId instanceof String str && !str.isBlank()) {
                coverImageId = UUID.fromString(str);
            }

            String coverImageUrl = (coverImageId != null) ? "/api/v1/public/images/" + coverImageId : null;
            String languageCode = rs.getString("language_code");
            String authorName = rs.getString("author_name");
            String editorName = rs.getString("editor_name");
            String localityName = rs.getString("locality_name");
            String localityNameTe = rs.getString("locality_name_te");
            String localitySlug = rs.getString("locality_slug");
            String categoryName = rs.getString("category_name");
            String categoryNameTe = rs.getString("category_name_te");
            String categorySlug = rs.getString("category_slug");
            boolean breaking = rs.getBoolean("is_breaking");
            Timestamp pubTs = rs.getTimestamp("published_at");
            Instant publishedAt = (pubTs != null) ? pubTs.toInstant() : null;
            Timestamp updTs = rs.getTimestamp("updated_at");
            Instant updatedAt = (updTs != null) ? updTs.toInstant() : null;

            return new PublicArticleDetailDto(
                    id,
                    slug,
                    title,
                    summary,
                    sanitizedContent,
                    coverImageId,
                    coverImageUrl,
                    languageCode,
                    authorName,
                    editorName,
                    localityName,
                    localityNameTe,
                    localitySlug,
                    categoryName,
                    categoryNameTe,
                    categorySlug,
                    breaking,
                    publishedAt,
                    updatedAt
            );
        }
    }
}
