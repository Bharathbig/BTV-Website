package com.btvnews.platform.editorial.internal.service;

import com.btvnews.platform.editorial.events.ArticlePublishedEvent;
import com.btvnews.platform.editorial.events.ArticleStatusChangedEvent;
import com.btvnews.platform.editorial.internal.domain.*;
import com.btvnews.platform.editorial.internal.dto.*;
import com.btvnews.platform.identity.User;
import com.btvnews.platform.identity.UserRepository;
import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import com.btvnews.platform.shared.exception.UnauthorizedActionException;
import com.btvnews.platform.taxonomy.Category;
import com.btvnews.platform.taxonomy.CategoryRepository;
import com.btvnews.platform.taxonomy.Locality;
import com.btvnews.platform.taxonomy.LocalityRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Service
public class EditorialWorkflowService {

    private final ArticleRepository articleRepository;
    private final ArticleWorkflowLogRepository workflowLogRepository;
    private final UserRepository userRepository;
    private final LocalityRepository localityRepository;
    private final CategoryRepository categoryRepository;
    private final HtmlSanitizerService htmlSanitizerService;
    private final SlugGeneratorService slugGeneratorService;
    private final ApplicationEventPublisher eventPublisher;

    public EditorialWorkflowService(ArticleRepository articleRepository,
                                    ArticleWorkflowLogRepository workflowLogRepository,
                                    UserRepository userRepository,
                                    LocalityRepository localityRepository,
                                    CategoryRepository categoryRepository,
                                    HtmlSanitizerService htmlSanitizerService,
                                    SlugGeneratorService slugGeneratorService,
                                    ApplicationEventPublisher eventPublisher) {
        this.articleRepository = articleRepository;
        this.workflowLogRepository = workflowLogRepository;
        this.userRepository = userRepository;
        this.localityRepository = localityRepository;
        this.categoryRepository = categoryRepository;
        this.htmlSanitizerService = htmlSanitizerService;
        this.slugGeneratorService = slugGeneratorService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ArticleDetailResponse createDraft(UpsertArticleRequest request, Long authorId) {
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found: " + authorId));

        Locality locality = localityRepository.findById(request.localityId())
                .orElseThrow(() -> new ResourceNotFoundException("Locality not found: " + request.localityId()));

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));

        String sanitizedHtml = htmlSanitizerService.sanitize(request.rawHtmlContent());
        String baseSlug = slugGeneratorService.generateSlug(request.title());
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        String slug = baseSlug + "-" + uniqueSuffix;
        while (articleRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Article article = new Article();
        article.setSlug(slug);
        article.setTitle(request.title().trim());
        article.setSummary(request.summary().trim());
        article.setSanitizedContent(sanitizedHtml);
        article.setCoverImageId(request.coverImageId());
        article.setLanguageCode(request.languageCode() != null && !request.languageCode().isBlank()
                ? request.languageCode().trim() : "te");
        article.setAuthor(author);
        article.setLocality(locality);
        article.setCategory(category);
        article.setStatus(ArticleStatus.DRAFT);
        article.setBreaking(false);
        article.setCreatedAt(Instant.now());
        article.setUpdatedAt(Instant.now());

        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                authorId,
                null,
                ArticleStatus.DRAFT.name(),
                "CREATE_DRAFT",
                "Initial draft created"
        );
        ArticleWorkflowLog savedLog = workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                authorId,
                ArticleStatus.DRAFT.name(),
                "Initial draft created"
        ));

        return ArticleDetailResponse.fromEntity(saved, List.of(WorkflowLogDto.fromEntity(savedLog)));
    }

    @Transactional
    public ArticleDetailResponse updateDraft(Long articleId, UpsertArticleRequest request, Long authorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        if (!article.getAuthor().getId().equals(authorId)) {
            throw new UnauthorizedActionException("You are not authorized to edit this article.");
        }

        Locality locality = localityRepository.findById(request.localityId())
                .orElseThrow(() -> new ResourceNotFoundException("Locality not found: " + request.localityId()));

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));

        String sanitizedHtml = htmlSanitizerService.sanitize(request.rawHtmlContent());

        article.updateDraftContent(
                request.title().trim(),
                request.summary().trim(),
                sanitizedHtml,
                request.coverImageId(),
                request.languageCode(),
                locality,
                category
        );

        if (!article.getTitle().equalsIgnoreCase(request.title().trim())) {
            String baseSlug = slugGeneratorService.generateSlug(request.title());
            String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
            String slug = baseSlug + "-" + uniqueSuffix;
            while (articleRepository.existsBySlug(slug) && !slug.equals(article.getSlug())) {
                slug = baseSlug + "-" + UUID.randomUUID().toString().substring(0, 8);
            }
            article.setSlug(slug);
        }

        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                authorId,
                saved.getStatus().name(),
                saved.getStatus().name(),
                "UPDATE_CONTENT",
                "Draft content updated"
        );
        workflowLogRepository.save(log);

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse submitForReview(Long articleId, Long authorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        if (!article.getAuthor().getId().equals(authorId)) {
            throw new UnauthorizedActionException("You are not authorized to submit this article.");
        }

        String previousStatus = article.getStatus().name();
        article.submitForReview();
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                authorId,
                previousStatus,
                ArticleStatus.PENDING_REVIEW.name(),
                "SUBMIT_FOR_REVIEW",
                "Article submitted for editorial review"
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                authorId,
                ArticleStatus.PENDING_REVIEW.name(),
                "Article submitted for review"
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse withdrawSubmission(Long articleId, Long authorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        if (!article.getAuthor().getId().equals(authorId)) {
            throw new UnauthorizedActionException("You are not authorized to withdraw this article.");
        }

        String previousStatus = article.getStatus().name();
        article.withdrawSubmission();
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                authorId,
                previousStatus,
                ArticleStatus.DRAFT.name(),
                "WITHDRAW_SUBMISSION",
                "Submission withdrawn by author"
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                authorId,
                ArticleStatus.DRAFT.name(),
                "Submission withdrawn by author"
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional(readOnly = true)
    public Page<ArticleSummaryResponse> getReporterArticles(Long authorId, ArticleStatus status, Pageable pageable) {
        return articleRepository.findReporterArticles(authorId, status, pageable)
                .map(ArticleSummaryResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public ArticleDetailResponse getReporterArticleDetail(Long articleId, Long authorId, boolean isAdmin) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        if (!isAdmin && !article.getAuthor().getId().equals(authorId)) {
            throw new UnauthorizedActionException("You are not authorized to view this article.");
        }

        List<WorkflowLogDto> logs = getWorkflowLogDtos(articleId);
        return ArticleDetailResponse.fromEntity(article, logs);
    }

    @Transactional(readOnly = true)
    public Page<ArticleSummaryResponse> getEditorQueue(ArticleStatus status, Long localityId, Pageable pageable) {
        Collection<ArticleStatus> statuses = (status != null)
                ? List.of(status)
                : List.of(ArticleStatus.PENDING_REVIEW, ArticleStatus.IN_REVIEW);

        return articleRepository.findEditorQueue(statuses, localityId, pageable)
                .map(ArticleSummaryResponse::fromEntity);
    }

    @Transactional
    public ArticleDetailResponse claimArticle(Long articleId, Long editorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        User editor = userRepository.findById(editorId)
                .orElseThrow(() -> new ResourceNotFoundException("Editor user not found: " + editorId));

        String previousStatus = article.getStatus().name();
        article.claimForReview(editor);
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                previousStatus,
                ArticleStatus.IN_REVIEW.name(),
                "CLAIM_ARTICLE",
                "Claimed for review by editor " + editor.getFullName()
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                saved.getAuthor().getId(),
                ArticleStatus.IN_REVIEW.name(),
                "Claimed by editor " + editor.getFullName()
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse approveAndPublish(Long articleId, Long editorId, boolean breaking) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        // If article has not been claimed yet, auto-claim for this editor/admin
        if (article.getStatus() == ArticleStatus.PENDING_REVIEW) {
            User editor = userRepository.findById(editorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Editor user not found: " + editorId));
            article.claimForReview(editor);
            ArticleWorkflowLog claimLog = new ArticleWorkflowLog(
                    article.getId(),
                    editorId,
                    ArticleStatus.PENDING_REVIEW.name(),
                    ArticleStatus.IN_REVIEW.name(),
                    "CLAIM_ARTICLE",
                    "Claimed for review by editor " + editor.getFullName()
            );
            workflowLogRepository.save(claimLog);
        }

        String previousStatus = article.getStatus().name();
        article.approveAndPublish(editorId, breaking);
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                previousStatus,
                ArticleStatus.PUBLISHED.name(),
                "APPROVE_AND_PUBLISH",
                breaking ? "Approved and published as BREAKING news" : "Approved and published"
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticlePublishedEvent(
                saved.getId(),
                saved.getSlug(),
                saved.getLocality().getId(),
                saved.getCategory().getId(),
                saved.getAuthor().getId(),
                saved.getPublishedAt()
        ));

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                saved.getAuthor().getId(),
                ArticleStatus.PUBLISHED.name(),
                breaking ? "Approved and published as breaking news" : "Approved and published"
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse rejectAndRequestChanges(Long articleId, Long editorId, String feedbackNotes) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        // If article has not been claimed yet, auto-claim for this editor/admin
        if (article.getStatus() == ArticleStatus.PENDING_REVIEW) {
            User editor = userRepository.findById(editorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Editor user not found: " + editorId));
            article.claimForReview(editor);
            ArticleWorkflowLog claimLog = new ArticleWorkflowLog(
                    article.getId(),
                    editorId,
                    ArticleStatus.PENDING_REVIEW.name(),
                    ArticleStatus.IN_REVIEW.name(),
                    "CLAIM_ARTICLE",
                    "Claimed for review by editor " + editor.getFullName()
            );
            workflowLogRepository.save(claimLog);
        }

        String previousStatus = article.getStatus().name();
        article.requestChanges(editorId, feedbackNotes);
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                previousStatus,
                ArticleStatus.CHANGES_REQUESTED.name(),
                "REQUEST_CHANGES",
                feedbackNotes
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                saved.getAuthor().getId(),
                ArticleStatus.CHANGES_REQUESTED.name(),
                feedbackNotes
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse archiveArticle(Long articleId, Long editorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        String previousStatus = article.getStatus().name();
        article.archive(editorId);
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                previousStatus,
                ArticleStatus.ARCHIVED.name(),
                "ARCHIVE_ARTICLE",
                "Article archived by editor"
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                saved.getAuthor().getId(),
                ArticleStatus.ARCHIVED.name(),
                "Article archived"
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public ArticleDetailResponse unarchiveArticle(Long articleId, Long editorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        String previousStatus = article.getStatus().name();
        article.unarchiveAndPublish(editorId);
        Article saved = articleRepository.save(article);

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                previousStatus,
                ArticleStatus.PUBLISHED.name(),
                "RESTORE_ARTICLE",
                "Article restored and published live"
        );
        workflowLogRepository.save(log);

        eventPublisher.publishEvent(new ArticlePublishedEvent(
                saved.getId(),
                saved.getSlug(),
                saved.getLocality().getId(),
                saved.getCategory().getId(),
                saved.getAuthor().getId(),
                saved.getPublishedAt()
        ));

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                saved.getId(),
                saved.getTitle(),
                saved.getAuthor().getId(),
                ArticleStatus.PUBLISHED.name(),
                "Article restored and published live"
        ));

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    @Transactional
    public void deleteArticle(Long articleId, Long actorId) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        eventPublisher.publishEvent(new ArticleStatusChangedEvent(
                article.getId(),
                article.getTitle(),
                article.getAuthor().getId(),
                "ARCHIVED",
                "Article permanently deleted"
        ));

        workflowLogRepository.deleteAll(workflowLogRepository.findByArticleIdOrderByCreatedAtDesc(articleId));
        articleRepository.delete(article);
    }

    @Transactional
    public ArticleDetailResponse updateBreakingStatus(Long articleId, Long editorId, boolean breaking) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found: " + articleId));

        article.setBreaking(breaking);
        Article saved = articleRepository.save(article);

        String action = breaking ? "SET_BREAKING" : "REMOVE_BREAKING";
        String comment = breaking ? "Marked as BREAKING news" : "Removed breaking news tag";

        ArticleWorkflowLog log = new ArticleWorkflowLog(
                saved.getId(),
                editorId,
                saved.getStatus().name(),
                saved.getStatus().name(),
                action,
                comment
        );
        workflowLogRepository.save(log);

        if (saved.getStatus() == ArticleStatus.PUBLISHED) {
            eventPublisher.publishEvent(new ArticlePublishedEvent(
                    saved.getId(),
                    saved.getSlug(),
                    saved.getLocality().getId(),
                    saved.getCategory().getId(),
                    saved.getAuthor().getId(),
                    saved.getPublishedAt()
            ));
        }

        List<WorkflowLogDto> logs = getWorkflowLogDtos(saved.getId());
        return ArticleDetailResponse.fromEntity(saved, logs);
    }

    private List<WorkflowLogDto> getWorkflowLogDtos(Long articleId) {
        return workflowLogRepository.findByArticleIdOrderByCreatedAtDesc(articleId)
                .stream()
                .map(WorkflowLogDto::fromEntity)
                .toList();
    }
}
