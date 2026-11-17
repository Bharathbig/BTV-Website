package com.btvnews.platform.publishing;

import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import com.btvnews.platform.shared.exception.GlobalExceptionHandler;
import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import com.btvnews.platform.shared.security.JwtAuthenticationFilter;
import com.btvnews.platform.shared.security.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = PublicNewsController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {SecurityConfig.class, JwtAuthenticationFilter.class}
        )
)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class PublicNewsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PublicFeedService publicFeedService;

    @Test
    @DisplayName("GET /api/v1/public/articles - returns 200 with bilingual metadata, cover image URL, and pagination")
    void shouldReturnPublicFeedSuccessfully() throws Exception {
        UUID coverId = UUID.randomUUID();
        PublicArticleSummaryDto item = new PublicArticleSummaryDto(
                101L,
                "visakhapatnam-metro-expansion",
                "విశాఖపట్నం మెట్రో విస్తరణ పనులు",
                "గాజువాక నుండి కొమ్మాది వరకు మెట్రో పనులు శరవేగంగా సాగుతున్నాయి.",
                coverId,
                "/api/v1/public/images/" + coverId,
                "te",
                "రామారావు",
                "Visakhapatnam - Gajuwaka",
                "విశాఖపట్నం - గాజువాక",
                "visakhapatnam-gajuwaka",
                "Development",
                "అభివృద్ధి",
                "development",
                true,
                Instant.parse("2026-11-17T00:00:00Z")
        );

        PagedResponse<PublicArticleSummaryDto> page = new PagedResponse<>(
                List.of(item),
                0,
                12,
                1L,
                1,
                true
        );

        when(publicFeedService.getPublicFeed(isNull(), isNull(), isNull(), isNull(), isNull(), eq(0), eq(12)))
                .thenReturn(page);

        mockMvc.perform(get("/api/v1/public/articles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(101))
                .andExpect(jsonPath("$.content[0].slug").value("visakhapatnam-metro-expansion"))
                .andExpect(jsonPath("$.content[0].title").value("విశాఖపట్నం మెట్రో విస్తరణ పనులు"))
                .andExpect(jsonPath("$.content[0].summary").value("గాజువాక నుండి కొమ్మాది వరకు మెట్రో పనులు శరవేగంగా సాగుతున్నాయి."))
                .andExpect(jsonPath("$.content[0].coverImageId").value(coverId.toString()))
                .andExpect(jsonPath("$.content[0].coverImageUrl").value("/api/v1/public/images/" + coverId))
                .andExpect(jsonPath("$.content[0].languageCode").value("te"))
                .andExpect(jsonPath("$.content[0].authorName").value("రామారావు"))
                .andExpect(jsonPath("$.content[0].localityName").value("Visakhapatnam - Gajuwaka"))
                .andExpect(jsonPath("$.content[0].localityNameTe").value("విశాఖపట్నం - గాజువాక"))
                .andExpect(jsonPath("$.content[0].localitySlug").value("visakhapatnam-gajuwaka"))
                .andExpect(jsonPath("$.content[0].categoryName").value("Development"))
                .andExpect(jsonPath("$.content[0].categoryNameTe").value("అభివృద్ధి"))
                .andExpect(jsonPath("$.content[0].categorySlug").value("development"))
                .andExpect(jsonPath("$.content[0].breaking").value(true))
                .andExpect(jsonPath("$.content[0].publishedAt").value("2026-11-17T00:00:00Z"))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(12))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.totalPages").value(1))
                .andExpect(jsonPath("$.last").value(true));
    }

    @Test
    @DisplayName("GET /api/v1/public/articles with query params - passes all filters to PublicFeedService")
    void shouldPassAllQueryFiltersToService() throws Exception {
        PagedResponse<PublicArticleSummaryDto> emptyPage = new PagedResponse<>(
                List.of(),
                2,
                10,
                0L,
                0,
                true
        );

        when(publicFeedService.getPublicFeed("gajuwaka", "politics", "te", "మెట్రో", true, 2, 10))
                .thenReturn(emptyPage);

        mockMvc.perform(get("/api/v1/public/articles")
                        .param("locality", "gajuwaka")
                        .param("category", "politics")
                        .param("lang", "te")
                        .param("q", "మెట్రో")
                        .param("breaking", "true")
                        .param("page", "2")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(2))
                .andExpect(jsonPath("$.size").value(10))
                .andExpect(jsonPath("$.content").isArray());

        verify(publicFeedService).getPublicFeed("gajuwaka", "politics", "te", "మెట్రో", true, 2, 10);
    }

    @Test
    @DisplayName("GET /api/v1/public/articles/{slug} - returns 200 with full article detail")
    void shouldReturnArticleDetailBySlug() throws Exception {
        UUID coverId = UUID.randomUUID();
        PublicArticleDetailDto detail = new PublicArticleDetailDto(
                101L,
                "visakhapatnam-metro-expansion",
                "విశాఖపట్నం మెట్రో విస్తరణ పనులు",
                "గాజువాక నుండి కొమ్మాది వరకు మెట్రో పనులు శరవేగంగా సాగుతున్నాయి.",
                "<p>విశాఖపట్నం నగరంలో ట్రాఫిక్ సమస్యలను అధిగమించడానికి మెట్రో రైలు ప్రాజెక్టును ప్రభుత్వం వేగవంతం చేసింది.</p>",
                coverId,
                "/api/v1/public/images/" + coverId,
                "te",
                "రామారావు",
                "శ్రీనివాస రావు",
                "Visakhapatnam - Gajuwaka",
                "విశాఖపట్నం - గాజువాక",
                "visakhapatnam-gajuwaka",
                "Development",
                "అభివృద్ధి",
                "development",
                false,
                Instant.parse("2026-11-17T00:00:00Z"),
                Instant.parse("2026-11-17T01:00:00Z")
        );

        when(publicFeedService.getArticleBySlug("visakhapatnam-metro-expansion"))
                .thenReturn(detail);

        mockMvc.perform(get("/api/v1/public/articles/visakhapatnam-metro-expansion"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.slug").value("visakhapatnam-metro-expansion"))
                .andExpect(jsonPath("$.title").value("విశాఖపట్నం మెట్రో విస్తరణ పనులు"))
                .andExpect(jsonPath("$.summary").value("గాజువాక నుండి కొమ్మాది వరకు మెట్రో పనులు శరవేగంగా సాగుతున్నాయి."))
                .andExpect(jsonPath("$.sanitizedContent").value("<p>విశాఖపట్నం నగరంలో ట్రాఫిక్ సమస్యలను అధిగమించడానికి మెట్రో రైలు ప్రాజెక్టును ప్రభుత్వం వేగవంతం చేసింది.</p>"))
                .andExpect(jsonPath("$.coverImageId").value(coverId.toString()))
                .andExpect(jsonPath("$.coverImageUrl").value("/api/v1/public/images/" + coverId))
                .andExpect(jsonPath("$.languageCode").value("te"))
                .andExpect(jsonPath("$.authorName").value("రామారావు"))
                .andExpect(jsonPath("$.editorName").value("శ్రీనివాస రావు"))
                .andExpect(jsonPath("$.localityName").value("Visakhapatnam - Gajuwaka"))
                .andExpect(jsonPath("$.localityNameTe").value("విశాఖపట్నం - గాజువాక"))
                .andExpect(jsonPath("$.localitySlug").value("visakhapatnam-gajuwaka"))
                .andExpect(jsonPath("$.categoryName").value("Development"))
                .andExpect(jsonPath("$.categoryNameTe").value("అభివృద్ధి"))
                .andExpect(jsonPath("$.categorySlug").value("development"))
                .andExpect(jsonPath("$.breaking").value(false))
                .andExpect(jsonPath("$.publishedAt").value("2026-11-17T00:00:00Z"))
                .andExpect(jsonPath("$.updatedAt").value("2026-11-17T01:00:00Z"));
    }

    @Test
    @DisplayName("GET /api/v1/public/articles/{slug} - returns 404 ProblemDetail when article not found")
    void shouldReturn404WhenArticleNotFound() throws Exception {
        when(publicFeedService.getArticleBySlug("unknown-slug"))
                .thenThrow(new ResourceNotFoundException("Article not found with slug: unknown-slug"));

        mockMvc.perform(get("/api/v1/public/articles/unknown-slug"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Article not found with slug: unknown-slug"));
    }
}
