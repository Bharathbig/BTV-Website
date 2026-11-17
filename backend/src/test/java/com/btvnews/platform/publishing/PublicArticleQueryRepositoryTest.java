package com.btvnews.platform.publishing;

import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PublicArticleQueryRepositoryTest {

    @Mock
    private NamedParameterJdbcTemplate jdbcTemplate;

    private PublicArticleQueryRepository queryRepository;

    @BeforeEach
    void setUp() {
        queryRepository = new PublicArticleQueryRepository(jdbcTemplate);
    }

    @Test
    @DisplayName("findFeed: builds dynamic SQL with filters, plainto_tsquery, and pagination parameters")
    void shouldBuildQueryWithFiltersAndPagination() {
        when(jdbcTemplate.queryForObject(anyString(), any(MapSqlParameterSource.class), eq(Long.class)))
                .thenReturn(45L);

        UUID coverId = UUID.randomUUID();
        PublicArticleSummaryDto sampleItem = new PublicArticleSummaryDto(
                1L, "slug-1", "టైటిల్", "సమ్మరీ", coverId, "/api/v1/public/images/" + coverId,
                "te", "రచయిత", "విశాఖ", "విశాఖపట్నం", "visakhapatnam",
                "రాజకీయాలు", "రాజకీయాలు", "politics", false, Instant.now()
        );

        when(jdbcTemplate.query(anyString(), any(MapSqlParameterSource.class), any(RowMapper.class)))
                .thenReturn(List.of(sampleItem));

        PagedResponse<PublicArticleSummaryDto> result = queryRepository.findFeed(
                "visakhapatnam",
                "politics",
                "te",
                "మెట్రో ప్రాజెక్ట్",
                true,
                1,
                10
        );

        assertThat(result).isNotNull();
        assertThat(result.totalElements()).isEqualTo(45L);
        assertThat(result.totalPages()).isEqualTo(5);
        assertThat(result.page()).isEqualTo(1);
        assertThat(result.size()).isEqualTo(10);
        assertThat(result.last()).isFalse();
        assertThat(result.content()).hasSize(1);

        ArgumentCaptor<String> sqlCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<MapSqlParameterSource> paramsCaptor = ArgumentCaptor.forClass(MapSqlParameterSource.class);

        verify(jdbcTemplate).query(sqlCaptor.capture(), paramsCaptor.capture(), any(RowMapper.class));

        String executedSql = sqlCaptor.getValue();
        MapSqlParameterSource params = paramsCaptor.getValue();

        assertThat(executedSql).contains("a.status = 'PUBLISHED'");
        assertThat(executedSql).contains("l.slug = :localitySlug");
        assertThat(executedSql).contains("c.slug = :categorySlug");
        assertThat(executedSql).contains("a.language_code = :languageCode");
        assertThat(executedSql).contains("a.is_breaking = :breaking");
        assertThat(executedSql).contains("a.search_vector @@ plainto_tsquery('simple', :searchQuery)");
        assertThat(executedSql).contains("a.title ILIKE CONCAT('%', :searchQuery, '%')");
        assertThat(executedSql).contains("ORDER BY a.published_at DESC, a.id DESC");
        assertThat(executedSql).contains("LIMIT :limit OFFSET :offset");

        assertThat(params.getValue("localitySlug")).isEqualTo("visakhapatnam");
        assertThat(params.getValue("categorySlug")).isEqualTo("politics");
        assertThat(params.getValue("languageCode")).isEqualTo("te");
        assertThat(params.getValue("breaking")).isEqualTo(true);
        assertThat(params.getValue("searchQuery")).isEqualTo("మెట్రో ప్రాజెక్ట్");
        assertThat(params.getValue("limit")).isEqualTo(10);
        assertThat(params.getValue("offset")).isEqualTo(10);
    }

    @Test
    @DisplayName("findFeed: handles null filters and returns empty content cleanly")
    void shouldHandleNullFilters() {
        when(jdbcTemplate.queryForObject(anyString(), any(MapSqlParameterSource.class), eq(Long.class)))
                .thenReturn(0L);

        when(jdbcTemplate.query(anyString(), any(MapSqlParameterSource.class), any(RowMapper.class)))
                .thenReturn(List.of());

        PagedResponse<PublicArticleSummaryDto> result = queryRepository.findFeed(
                null, null, null, null, null, 0, 12
        );

        assertThat(result).isNotNull();
        assertThat(result.totalElements()).isEqualTo(0L);
        assertThat(result.totalPages()).isEqualTo(0);
        assertThat(result.last()).isTrue();
        assertThat(result.content()).isEmpty();
    }

    @Test
    @DisplayName("findDetailBySlug: returns populated article detail when found")
    void shouldFindDetailBySlug() {
        UUID coverId = UUID.randomUUID();
        PublicArticleDetailDto detail = new PublicArticleDetailDto(
                5L, "detail-slug", "వివరాల శీర్షిక", "వివరణ", "<p>పూర్తి కథనం</p>",
                coverId, "/api/v1/public/images/" + coverId, "te", "రచయిత", "ఎడిటర్",
                "విజయవాడ", "విజయవాడ", "vijayawada", "నేరాలు", "నేరాలు", "crime",
                false, Instant.now(), Instant.now()
        );

        when(jdbcTemplate.query(anyString(), any(MapSqlParameterSource.class), any(RowMapper.class)))
                .thenReturn(List.of(detail));

        Optional<PublicArticleDetailDto> result = queryRepository.findDetailBySlug("detail-slug");

        assertThat(result).isPresent();
        assertThat(result.get().slug()).isEqualTo("detail-slug");
        assertThat(result.get().sanitizedContent()).isEqualTo("<p>పూర్తి కథనం</p>");
        assertThat(result.get().editorName()).isEqualTo("ఎడిటర్");

        ArgumentCaptor<MapSqlParameterSource> paramsCaptor = ArgumentCaptor.forClass(MapSqlParameterSource.class);
        verify(jdbcTemplate).query(contains("WHERE a.status = 'PUBLISHED' AND (a.slug = :slug OR a.slug LIKE CONCAT('%-', :slug))"),
                paramsCaptor.capture(), any(RowMapper.class));
        assertThat(paramsCaptor.getValue().getValue("slug")).isEqualTo("detail-slug");
    }

    @Test
    @DisplayName("findDetailBySlug: returns empty Optional when not found")
    void shouldReturnEmptyWhenSlugNotFound() {
        when(jdbcTemplate.query(anyString(), any(MapSqlParameterSource.class), any(RowMapper.class)))
                .thenReturn(List.of());

        Optional<PublicArticleDetailDto> result = queryRepository.findDetailBySlug("missing-slug");

        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("RowMappers: correctly map ResultSet rows with UUID and String coverImageId")
    void shouldMapResultSetCorrectly() throws SQLException {
        UUID coverId = UUID.randomUUID();
        Timestamp nowTs = Timestamp.from(Instant.now());

        // Test Summary RowMapper via direct invocation using mock ResultSet
        ResultSet summaryRs = mock(ResultSet.class);
        when(summaryRs.getLong("id")).thenReturn(10L);
        when(summaryRs.getString("slug")).thenReturn("test-slug");
        when(summaryRs.getString("title")).thenReturn("శీర్షిక");
        when(summaryRs.getString("summary")).thenReturn("సారాంశం");
        when(summaryRs.getObject("cover_image_id")).thenReturn(coverId.toString());
        when(summaryRs.getString("language_code")).thenReturn("te");
        when(summaryRs.getString("author_name")).thenReturn("రచయిత");
        when(summaryRs.getString("locality_name")).thenReturn("Nellore");
        when(summaryRs.getString("locality_name_te")).thenReturn("నెల్లూరు");
        when(summaryRs.getString("locality_slug")).thenReturn("nellore");
        when(summaryRs.getString("category_name")).thenReturn("Sports");
        when(summaryRs.getString("category_name_te")).thenReturn("క్రీడలు");
        when(summaryRs.getString("category_slug")).thenReturn("sports");
        when(summaryRs.getBoolean("is_breaking")).thenReturn(true);
        when(summaryRs.getTimestamp("published_at")).thenReturn(nowTs);

        // We can capture and invoke the mapper
        ArgumentCaptor<RowMapper<PublicArticleSummaryDto>> mapperCaptor = ArgumentCaptor.forClass(RowMapper.class);

        when(jdbcTemplate.queryForObject(anyString(), any(MapSqlParameterSource.class), eq(Long.class)))
                .thenReturn(1L);

        queryRepository.findFeed("nellore", null, null, null, null, 0, 10);

        verify(jdbcTemplate).query(anyString(), any(MapSqlParameterSource.class), mapperCaptor.capture());
        PublicArticleSummaryDto summaryDto = mapperCaptor.getValue().mapRow(summaryRs, 1);

        assertThat(summaryDto).isNotNull();
        assertThat(summaryDto.id()).isEqualTo(10L);
        assertThat(summaryDto.coverImageId()).isEqualTo(coverId);
        assertThat(summaryDto.coverImageUrl()).isEqualTo("/api/v1/public/images/" + coverId);
        assertThat(summaryDto.breaking()).isTrue();
        assertThat(summaryDto.localityNameTe()).isEqualTo("నెల్లూరు");
        assertThat(summaryDto.categoryNameTe()).isEqualTo("క్రీడలు");
    }
}
