package com.btvnews.platform.editorial;

import com.btvnews.platform.editorial.events.ArticlePublishedEvent;
import com.btvnews.platform.editorial.events.ArticleStatusChangedEvent;
import com.btvnews.platform.editorial.internal.domain.*;
import com.btvnews.platform.editorial.internal.dto.*;
import com.btvnews.platform.editorial.internal.service.EditorialWorkflowService;
import com.btvnews.platform.editorial.internal.service.HtmlSanitizerService;
import com.btvnews.platform.editorial.internal.service.SlugGeneratorService;
import com.btvnews.platform.identity.User;
import com.btvnews.platform.identity.UserRepository;
import com.btvnews.platform.shared.exception.InvalidWorkflowTransitionException;
import com.btvnews.platform.shared.exception.UnauthorizedActionException;
import com.btvnews.platform.taxonomy.Category;
import com.btvnews.platform.taxonomy.CategoryRepository;
import com.btvnews.platform.taxonomy.Locality;
import com.btvnews.platform.taxonomy.LocalityRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EditorialWorkflowServiceTest {

    @Mock
    private ArticleRepository articleRepository;

    @Mock
    private ArticleWorkflowLogRepository workflowLogRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private LocalityRepository localityRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private HtmlSanitizerService htmlSanitizerService;
    private SlugGeneratorService slugGeneratorService;
    private EditorialWorkflowService workflowService;

    private User reporter;
    private User editor;
    private Locality locality;
    private Category category;

    @BeforeEach
    void setUp() {
        htmlSanitizerService = new HtmlSanitizerService();
        slugGeneratorService = new SlugGeneratorService();
        workflowService = new EditorialWorkflowService(
                articleRepository,
                workflowLogRepository,
                userRepository,
                localityRepository,
                categoryRepository,
                htmlSanitizerService,
                slugGeneratorService,
                eventPublisher
        );

        reporter = new User(1L);
        reporter.setEmail("reporter@btvnews.com");
        reporter.setFullName("Ramesh Naidu");
        reporter.setRole("ROLE_REPORTER");

        editor = new User(2L);
        editor.setEmail("editor@btvnews.com");
        editor.setFullName("Srinivas Rao");
        editor.setRole("ROLE_EDITOR");

        locality = new Locality(1L);
        locality.setName("Visakhapatnam - Gajuwaka");
        locality.setNameTe("విశాఖపట్నం - గాజువాక");

        category = new Category(1L);
        category.setName("Civic Issues");
        category.setNameTe("ప్రజా సమస్యలు");
    }

    @Test
    @DisplayName("HTML Sanitizer: Strips XSS while preserving Telugu text and relative image URLs")
    void shouldSanitizeXssAndPreserveTeluguAndRelativeImageUrls() {
        String dirtyHtml = """
                <script>alert('xss')</script>
                <p>విశాఖపట్నం వార్తలు - మెట్రో పనులు ప్రారంభం</p>
                <img src="/api/v1/public/images/123e4567-e89b-12d3-a456-426614174000" onerror="alert(1)" alt="Metro Project" />
                <iframe src="https://evil.com"></iframe>
                <a href="https://btvnews.com" onclick="alert(2)">Read More</a>
                """;

        String cleanHtml = htmlSanitizerService.sanitize(dirtyHtml);

        assertThat(cleanHtml).doesNotContain("<script>");
        assertThat(cleanHtml).doesNotContain("alert('xss')");
        assertThat(cleanHtml).doesNotContain("<iframe>");
        assertThat(cleanHtml).doesNotContain("onerror");
        assertThat(cleanHtml).doesNotContain("onclick");

        assertThat(cleanHtml).contains("<p>విశాఖపట్నం వార్తలు - మెట్రో పనులు ప్రారంభం</p>");
        assertThat(cleanHtml).contains("src=\"/api/v1/public/images/123e4567-e89b-12d3-a456-426614174000\"");
        assertThat(cleanHtml).contains("alt=\"Metro Project\"");
        assertThat(cleanHtml).contains("href=\"https://btvnews.com\"");
    }

    @Test
    @DisplayName("Slug Generator: Preserves Telugu Unicode letters/marks and falls back on empty")
    void shouldGenerateTeluguSlugAndFallbackOnEmpty() {
        String teluguTitle = "గాజువాకలో కొత్త మెట్రో ప్రాజెక్ట్";
        String teluguSlug = slugGeneratorService.generateSlug(teluguTitle);
        assertThat(teluguSlug).isEqualTo("గాజువాకలో-కొత్త-మెట్రో-ప్రాజెక్ట్");

        String englishTitle = "New Metro Line in Vizag 2026!";
        String englishSlug = slugGeneratorService.generateSlug(englishTitle);
        assertThat(englishSlug).isEqualTo("new-metro-line-in-vizag-2026");

        String punctuationOnly = "!!! @@@ ### $$$ %%% ^^^";
        String fallbackSlug = slugGeneratorService.generateSlug(punctuationOnly);
        assertThat(fallbackSlug).startsWith("news-");
        assertThat(fallbackSlug.length()).isGreaterThan(10);

        String nullSlug = slugGeneratorService.generateSlug(null);
        assertThat(nullSlug).startsWith("news-");
    }

    @Test
    @DisplayName("State Machine: Illegal direct transitions throw InvalidWorkflowTransitionException")
    void shouldRejectIllegalStateTransitions() {
        Article article = new Article();
        article.setStatus(ArticleStatus.DRAFT);
        article.setAuthor(reporter);

        // DRAFT cannot jump directly to PUBLISHED, IN_REVIEW, or CHANGES_REQUESTED
        assertThatThrownBy(() -> article.approveAndPublish(editor.getId(), false))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        assertThatThrownBy(() -> article.claimForReview(editor))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        assertThatThrownBy(() -> article.requestChanges(editor.getId(), "Notes"))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        assertThatThrownBy(() -> article.archive(editor.getId()))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        // Transition DRAFT -> PENDING_REVIEW
        article.submitForReview();
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PENDING_REVIEW);

        // PENDING_REVIEW cannot jump directly to PUBLISHED or CHANGES_REQUESTED
        assertThatThrownBy(() -> article.approveAndPublish(editor.getId(), false))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        assertThatThrownBy(() -> article.requestChanges(editor.getId(), "Notes"))
                .isInstanceOf(InvalidWorkflowTransitionException.class);

        assertThatThrownBy(() -> article.archive(editor.getId()))
                .isInstanceOf(InvalidWorkflowTransitionException.class);
    }

    @Test
    @DisplayName("State Machine: Complete lifecycle DRAFT -> PENDING_REVIEW -> IN_REVIEW -> CHANGES_REQUESTED -> PENDING_REVIEW -> IN_REVIEW -> PUBLISHED -> ARCHIVED")
    void shouldCompleteFullEditorialLifecycle() {
        Article article = new Article();
        article.setStatus(ArticleStatus.DRAFT);
        article.setAuthor(reporter);
        article.setLocality(locality);
        article.setCategory(category);
        article.setTitle("Draft Title");
        article.setSummary("Draft Summary");
        article.setSanitizedContent("<p>Draft Content</p>");

        // Step 1: Submit draft for review
        article.submitForReview();
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PENDING_REVIEW);
        assertThat(article.getSubmittedAt()).isNotNull();

        // Step 2: Editor claims article
        article.claimForReview(editor);
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.IN_REVIEW);
        assertThat(article.getAssignedEditorId()).isEqualTo(editor.getId());

        // Step 3: Editor requests changes
        article.requestChanges(editor.getId(), "Please fix Telugu grammar in paragraph 2.");
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.CHANGES_REQUESTED);
        assertThat(article.getRejectionReason()).isEqualTo("Please fix Telugu grammar in paragraph 2.");

        // Step 4: Reporter updates content while in CHANGES_REQUESTED
        article.updateDraftContent(
                "Updated Telugu Title",
                "Updated Summary",
                "<p>Corrected Telugu Content</p>",
                null,
                "te",
                locality,
                category
        );
        assertThat(article.getTitle()).isEqualTo("Updated Telugu Title");

        // Step 5: Reporter resubmits
        article.submitForReview();
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PENDING_REVIEW);
        assertThat(article.getRejectionReason()).isNull();

        // Step 6: Editor claims again
        article.claimForReview(editor);
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.IN_REVIEW);

        // Step 7: Editor approves and publishes as breaking news
        article.approveAndPublish(editor.getId(), true);
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PUBLISHED);
        assertThat(article.isBreaking()).isTrue();
        assertThat(article.getPublishedAt()).isNotNull();

        // Step 8: Editor archives article
        article.archive(editor.getId());
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.ARCHIVED);

        // Step 9: Editor unarchives/restores article
        article.unarchiveAndPublish(editor.getId());
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PUBLISHED);
    }

    @Test
    @DisplayName("Service: Complete flow with mocks emits events and persists workflow logs")
    void shouldExecuteEditorialWorkflowInService() {
        UUID coverImageId = UUID.randomUUID();
        UpsertArticleRequest createReq = new UpsertArticleRequest(
                "విశాఖపట్నం కొత్త మెట్రో ప్రాజెక్ట్",
                "గాజువాక నుండి కొమ్మాది వరకు మెట్రో విస్తరణ",
                "<p>విశాఖపట్నం మెట్రో పనులు త్వరలో ప్రారంభం.</p><script>alert('hack')</script>",
                coverImageId,
                "te",
                1L,
                1L
        );

        when(userRepository.findById(1L)).thenReturn(Optional.of(reporter));
        when(localityRepository.findById(1L)).thenReturn(Optional.of(locality));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(articleRepository.existsBySlug(any())).thenReturn(false);

        when(articleRepository.save(any(Article.class))).thenAnswer(invocation -> {
            Article a = invocation.getArgument(0);
            if (a.getId() == null) {
                a.setId(100L);
            }
            return a;
        });

        when(workflowLogRepository.save(any(ArticleWorkflowLog.class))).thenAnswer(invocation -> {
            ArticleWorkflowLog log = invocation.getArgument(0);
            log.setId(1L);
            return log;
        });

        // 1. Create Draft
        ArticleDetailResponse draftResp = workflowService.createDraft(createReq, 1L);
        assertThat(draftResp.id()).isEqualTo(100L);
        assertThat(draftResp.status()).isEqualTo(ArticleStatus.DRAFT);
        assertThat(draftResp.sanitizedContent()).doesNotContain("<script>");
        assertThat(draftResp.sanitizedContent()).contains("విశాఖపట్నం మెట్రో పనులు త్వరలో ప్రారంభం.");
        assertThat(draftResp.slug()).startsWith("విశాఖపట్నం-కొత్త-మెట్రో-ప్రాజెక్ట్-");
        assertThat(draftResp.coverImageUrl()).isEqualTo("/api/v1/public/images/" + coverImageId);

        // 2. Submit for review
        Article article = new Article();
        article.setId(100L);
        article.setTitle("విశాఖపట్నం కొత్త మెట్రో ప్రాజెక్ట్");
        article.setSlug("విశాఖపట్నం-కొత్త-మెట్రో-ప్రాజెక్ట్");
        article.setAuthor(reporter);
        article.setLocality(locality);
        article.setCategory(category);
        article.setStatus(ArticleStatus.DRAFT);

        when(articleRepository.findById(100L)).thenReturn(Optional.of(article));

        ArticleDetailResponse submitResp = workflowService.submitForReview(100L, 1L);
        assertThat(submitResp.status()).isEqualTo(ArticleStatus.PENDING_REVIEW);

        // 3. Editor claims
        when(userRepository.findById(2L)).thenReturn(Optional.of(editor));
        ArticleDetailResponse claimResp = workflowService.claimArticle(100L, 2L);
        assertThat(claimResp.status()).isEqualTo(ArticleStatus.IN_REVIEW);

        // 4. Editor requests changes
        ArticleDetailResponse rejectResp = workflowService.rejectAndRequestChanges(
                100L, 2L, "దయచేసి వివరణను సరిచూడండి");
        assertThat(rejectResp.status()).isEqualTo(ArticleStatus.CHANGES_REQUESTED);
        assertThat(rejectResp.rejectionReason()).isEqualTo("దయచేసి వివరణను సరిచూడండి");

        // 5. Reporter resubmits
        workflowService.submitForReview(100L, 1L);
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.PENDING_REVIEW);

        // 6. Editor claims again
        workflowService.claimArticle(100L, 2L);
        assertThat(article.getStatus()).isEqualTo(ArticleStatus.IN_REVIEW);

        // 7. Editor approves and publishes
        ArticleDetailResponse publishResp = workflowService.approveAndPublish(100L, 2L, true);
        assertThat(publishResp.status()).isEqualTo(ArticleStatus.PUBLISHED);
        assertThat(publishResp.breaking()).isTrue();

        // Verify events published
        verify(eventPublisher, atLeastOnce()).publishEvent(any(ArticlePublishedEvent.class));
        verify(eventPublisher, atLeast(4)).publishEvent(any(ArticleStatusChangedEvent.class));
    }

    @Test
    @DisplayName("Security: Unauthorized user cannot edit another reporter's draft")
    void shouldRejectUpdateFromDifferentAuthor() {
        Article article = new Article();
        article.setId(100L);
        article.setStatus(ArticleStatus.DRAFT);
        article.setAuthor(reporter);

        when(articleRepository.findById(100L)).thenReturn(Optional.of(article));

        UpsertArticleRequest req = new UpsertArticleRequest(
                "Title", "Summary", "<p>Content</p>", null, "te", 1L, 1L);

        assertThatThrownBy(() -> workflowService.updateDraft(100L, req, 999L))
                .isInstanceOf(UnauthorizedActionException.class);
    }

    @Test
    @DisplayName("Workflow: Directly approving an article in PENDING_REVIEW auto-claims and publishes")
    void shouldAutoClaimAndPublishFromPendingReview() {
        Article article = new Article();
        article.setId(200L);
        article.setTitle("బ్రేకింగ్ న్యూస్ టైటిల్");
        article.setSlug("breaking-news-slug");
        article.setAuthor(reporter);
        article.setLocality(locality);
        article.setCategory(category);
        article.setStatus(ArticleStatus.PENDING_REVIEW);

        when(articleRepository.findById(200L)).thenReturn(Optional.of(article));
        when(userRepository.findById(2L)).thenReturn(Optional.of(editor));
        when(articleRepository.save(any(Article.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ArticleDetailResponse resp = workflowService.approveAndPublish(200L, 2L, false);

        assertThat(resp.status()).isEqualTo(ArticleStatus.PUBLISHED);
        assertThat(article.getAssignedEditorId()).isEqualTo(2L);
        verify(workflowLogRepository, times(2)).save(any(ArticleWorkflowLog.class));
    }
}
