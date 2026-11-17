package com.btvnews.platform.editorial;

import com.btvnews.platform.editorial.internal.domain.ArticleStatus;
import com.btvnews.platform.editorial.internal.dto.*;
import com.btvnews.platform.editorial.internal.service.EditorialWorkflowService;
import com.btvnews.platform.editorial.internal.web.EditorWorkflowController;
import com.btvnews.platform.editorial.internal.web.ReporterArticleController;
import com.btvnews.platform.identity.User;
import com.btvnews.platform.identity.UserRepository;
import com.btvnews.platform.shared.exception.GlobalExceptionHandler;
import com.btvnews.platform.shared.exception.InvalidWorkflowTransitionException;
import com.btvnews.platform.shared.security.JwtAuthenticationFilter;
import com.btvnews.platform.shared.security.SecurityConfig;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = {ReporterArticleController.class, EditorWorkflowController.class},
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {SecurityConfig.class, JwtAuthenticationFilter.class}
        )
)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class EditorialControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private EditorialWorkflowService workflowService;

    @MockBean
    private UserRepository userRepository;

    private ArticleDetailResponse sampleDetailResponse(Long id, ArticleStatus status) {
        UUID coverId = UUID.randomUUID();
        return new ArticleDetailResponse(
                id,
                "visakhapatnam-metro-news",
                "విశాఖపట్నం మెట్రో వార్తలు",
                "మెట్రో విస్తరణ తాజా సమాచారం",
                "<p>విశాఖపట్నం మెట్రో పనులు ప్రారంభం</p>",
                coverId,
                "/api/v1/public/images/" + coverId,
                "te",
                1L,
                "Ramesh Naidu",
                status == ArticleStatus.IN_REVIEW || status == ArticleStatus.PUBLISHED ? 2L : null,
                status == ArticleStatus.IN_REVIEW || status == ArticleStatus.PUBLISHED ? "Srinivas Rao" : null,
                1L,
                "Visakhapatnam - Gajuwaka",
                1L,
                "Civic Issues",
                status,
                false,
                null,
                0L,
                Instant.now(),
                status == ArticleStatus.PUBLISHED ? Instant.now() : null,
                Instant.now(),
                Instant.now(),
                List.of(new WorkflowLogDto(1L, id, 1L, "Ramesh Naidu", null, status.name(), "ACTION", "Test log", Instant.now()))
        );
    }

    @Test
    @DisplayName("POST /api/v1/reporter/articles - creates draft article and returns 201")
    void shouldCreateDraftArticle() throws Exception {
        UUID coverImageId = UUID.randomUUID();
        UpsertArticleRequest req = new UpsertArticleRequest(
                "విశాఖపట్నం మెట్రో వార్తలు",
                "మెట్రో విస్తరణ తాజా సమాచారం",
                "<p>విశాఖపట్నం మెట్రో పనులు ప్రారంభం</p>",
                coverImageId,
                "te",
                1L,
                1L
        );

        when(workflowService.createDraft(any(), anyLong()))
                .thenReturn(sampleDetailResponse(100L, ArticleStatus.DRAFT));

        mockMvc.perform(post("/api/v1/reporter/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.title").value("విశాఖపట్నం మెట్రో వార్తలు"))
                .andExpect(jsonPath("$.languageCode").value("te"));
    }

    @Test
    @DisplayName("PUT /api/v1/reporter/articles/{id} - updates draft article and returns 200")
    void shouldUpdateDraftArticle() throws Exception {
        UpsertArticleRequest req = new UpsertArticleRequest(
                "విశాఖపట్నం మెట్రో వార్తలు - అప్‌డేట్",
                "తాజా సవరించిన సమాచారం",
                "<p>సవరించిన కంటెంట్</p>",
                null,
                "te",
                1L,
                1L
        );

        when(workflowService.updateDraft(eq(100L), any(), anyLong()))
                .thenReturn(sampleDetailResponse(100L, ArticleStatus.DRAFT));

        mockMvc.perform(put("/api/v1/reporter/articles/{id}", 100L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.status").value("DRAFT"));
    }

    @Test
    @DisplayName("PATCH /api/v1/reporter/articles/{id}/submit - submits article for review")
    void shouldSubmitArticleForReview() throws Exception {
        when(workflowService.submitForReview(eq(100L), anyLong()))
                .thenReturn(sampleDetailResponse(100L, ArticleStatus.PENDING_REVIEW));

        mockMvc.perform(patch("/api/v1/reporter/articles/{id}/submit", 100L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.status").value("PENDING_REVIEW"));
    }

    @Test
    @DisplayName("PATCH /api/v1/reporter/articles/{id}/withdraw - withdraws submission back to DRAFT")
    void shouldWithdrawSubmission() throws Exception {
        when(workflowService.withdrawSubmission(eq(100L), anyLong()))
                .thenReturn(sampleDetailResponse(100L, ArticleStatus.DRAFT));

        mockMvc.perform(patch("/api/v1/reporter/articles/{id}/withdraw", 100L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.status").value("DRAFT"));
    }

    @Test
    @DisplayName("GET /api/v1/reporter/articles - returns paginated reporter articles")
    void shouldGetReporterArticles() throws Exception {
        ArticleSummaryResponse summary = new ArticleSummaryResponse(
                100L,
                "visakhapatnam-metro-news",
                "విశాఖపట్నం మెట్రో వార్తలు",
                "సారాంశం",
                null,
                null,
                "te",
                1L,
                "Ramesh Naidu",
                null,
                null,
                1L,
                "Visakhapatnam - Gajuwaka",
                1L,
                "Civic Issues",
                ArticleStatus.DRAFT,
                false,
                0L,
                null,
                null,
                Instant.now(),
                Instant.now()
        );

        when(workflowService.getReporterArticles(anyLong(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(summary), PageRequest.of(0, 10), 1));

        mockMvc.perform(get("/api/v1/reporter/articles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(100))
                .andExpect(jsonPath("$.content[0].title").value("విశాఖపట్నం మెట్రో వార్తలు"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    @DisplayName("GET /api/v1/reporter/articles/{id} - returns article detail with workflow audit logs")
    void shouldGetArticleDetail() throws Exception {
        when(workflowService.getReporterArticleDetail(eq(100L), anyLong(), anyBoolean()))
                .thenReturn(sampleDetailResponse(100L, ArticleStatus.PENDING_REVIEW));

        mockMvc.perform(get("/api/v1/reporter/articles/{id}", 100L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100))
                .andExpect(jsonPath("$.workflowLogs").isArray())
                .andExpect(jsonPath("$.workflowLogs[0].actionType").value("ACTION"));
    }

    @Test
    @DisplayName("GET /api/v1/editor/queue - returns editor queue with pending and in-review articles")
    void shouldGetEditorQueue() throws Exception {
        ArticleSummaryResponse queueItem = new ArticleSummaryResponse(
                101L,
                "queue-article",
                "క్యూలో ఉన్న ఆర్టికల్",
                "సారాంశం",
                null,
                null,
                "te",
                1L,
                "Ramesh Naidu",
                null,
                null,
                1L,
                "Visakhapatnam - Gajuwaka",
                1L,
                "Civic Issues",
                ArticleStatus.PENDING_REVIEW,
                false,
                0L,
                Instant.now(),
                null,
                Instant.now(),
                Instant.now()
        );

        when(workflowService.getEditorQueue(any(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(queueItem), PageRequest.of(0, 10), 1));

        mockMvc.perform(get("/api/v1/editor/queue"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(101))
                .andExpect(jsonPath("$.content[0].status").value("PENDING_REVIEW"));
    }

    @Test
    @DisplayName("PATCH /api/v1/editor/articles/{id}/claim - claims article for review")
    void shouldClaimArticle() throws Exception {
        when(workflowService.claimArticle(eq(101L), anyLong()))
                .thenReturn(sampleDetailResponse(101L, ArticleStatus.IN_REVIEW));

        mockMvc.perform(patch("/api/v1/editor/articles/{id}/claim", 101L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.status").value("IN_REVIEW"));
    }

    @Test
    @DisplayName("POST /api/v1/editor/articles/{id}/approve - approves and publishes article")
    void shouldApproveArticle() throws Exception {
        ApproveArticleRequest req = new ApproveArticleRequest(true);

        when(workflowService.approveAndPublish(eq(101L), anyLong(), eq(true)))
                .thenReturn(sampleDetailResponse(101L, ArticleStatus.PUBLISHED));

        mockMvc.perform(post("/api/v1/editor/articles/{id}/approve", 101L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.status").value("PUBLISHED"));
    }

    @Test
    @DisplayName("POST /api/v1/editor/articles/{id}/reject - requests changes on article")
    void shouldRejectArticleAndRequestChanges() throws Exception {
        RejectArticleRequest req = new RejectArticleRequest("దయచేసి హెడ్‌లైన్ మార్చండి");

        when(workflowService.rejectAndRequestChanges(eq(101L), anyLong(), eq("దయచేసి హెడ్‌లైన్ మార్చండి")))
                .thenReturn(sampleDetailResponse(101L, ArticleStatus.CHANGES_REQUESTED));

        mockMvc.perform(post("/api/v1/editor/articles/{id}/reject", 101L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.status").value("CHANGES_REQUESTED"));
    }

    @Test
    @DisplayName("PATCH /api/v1/editor/articles/{id}/archive - archives published article")
    void shouldArchiveArticle() throws Exception {
        when(workflowService.archiveArticle(eq(101L), anyLong()))
                .thenReturn(sampleDetailResponse(101L, ArticleStatus.ARCHIVED));

        mockMvc.perform(patch("/api/v1/editor/articles/{id}/archive", 101L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(101))
                .andExpect(jsonPath("$.status").value("ARCHIVED"));
    }

    @Test
    @DisplayName("Validation: POST /api/v1/reporter/articles returns 400 ProblemDetail on invalid input")
    void shouldReturn400OnValidationFailure() throws Exception {
        UpsertArticleRequest invalidReq = new UpsertArticleRequest(
                "", // Blank title
                "", // Blank summary
                "", // Blank content
                null,
                "te",
                null, // Missing locality
                null  // Missing category
        );

        mockMvc.perform(post("/api/v1/reporter/articles")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.title").value("Bad Request"))
                .andExpect(jsonPath("$.errors").isMap());
    }

    @Test
    @DisplayName("Error Handling: Invalid state transition returns 409 Conflict ProblemDetail")
    void shouldReturn409OnInvalidWorkflowTransition() throws Exception {
        when(workflowService.submitForReview(eq(999L), anyLong()))
                .thenThrow(new InvalidWorkflowTransitionException("Cannot transition article from PUBLISHED to PENDING_REVIEW"));

        mockMvc.perform(patch("/api/v1/reporter/articles/{id}/submit", 999L))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.detail").value("Cannot transition article from PUBLISHED to PENDING_REVIEW"));
    }
}
