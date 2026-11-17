package com.btvnews.platform.editorial.internal.domain;

import com.btvnews.platform.identity.User;
import com.btvnews.platform.shared.exception.InvalidWorkflowTransitionException;
import com.btvnews.platform.taxonomy.Category;
import com.btvnews.platform.taxonomy.Locality;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "articles")
public class Article {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "slug", nullable = false, unique = true, length = 220)
    private String slug;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @Column(name = "summary", nullable = false, length = 800)
    private String summary;

    @Column(name = "sanitized_content", nullable = false, columnDefinition = "TEXT")
    private String sanitizedContent;

    @Column(name = "cover_image_id")
    private UUID coverImageId;

    @Column(name = "language_code", nullable = false, length = 10)
    private String languageCode = "te";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_editor_id")
    private User assignedEditor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "locality_id", nullable = false)
    private Locality locality;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private ArticleStatus status = ArticleStatus.DRAFT;

    @Column(name = "is_breaking", nullable = false)
    private boolean breaking = false;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Version
    @Column(name = "version", nullable = false)
    private Long version = 0L;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Article() {
    }

    @PrePersist
    public void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
        if (languageCode == null || languageCode.isBlank()) {
            languageCode = "te";
        }
        if (status == null) {
            status = ArticleStatus.DRAFT;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
    }

    // Domain methods

    public String getCoverImageUrl() {
        return coverImageId != null ? "/api/v1/public/images/" + coverImageId : null;
    }

    public void updateDraftContent(String title, String summary, String sanitizedContent,
                                   UUID coverImageId, String languageCode,
                                   Locality locality, Category category) {
        if (this.status != ArticleStatus.DRAFT && this.status != ArticleStatus.CHANGES_REQUESTED) {
            throw new InvalidWorkflowTransitionException(
                    "Cannot update article content when status is " + this.status +
                            ". Content can only be updated in DRAFT or CHANGES_REQUESTED status."
            );
        }
        this.title = title;
        this.summary = summary;
        this.sanitizedContent = sanitizedContent;
        this.coverImageId = coverImageId;
        if (languageCode != null && !languageCode.isBlank()) {
            this.languageCode = languageCode;
        }
        if (locality != null) {
            this.locality = locality;
        }
        if (category != null) {
            this.category = category;
        }
        this.updatedAt = Instant.now();
    }

    public void updateDraftContent(String title, String summary, String sanitizedContent,
                                   UUID coverImageId, String languageCode,
                                   Long localityId, Long categoryId) {
        Locality loc = localityId != null ? new Locality(localityId) : this.locality;
        Category cat = categoryId != null ? new Category(categoryId) : this.category;
        updateDraftContent(title, summary, sanitizedContent, coverImageId, languageCode, loc, cat);
    }

    public void submitForReview() {
        this.status.validateTransitionTo(ArticleStatus.PENDING_REVIEW);
        this.status = ArticleStatus.PENDING_REVIEW;
        this.submittedAt = Instant.now();
        this.rejectionReason = null;
        this.updatedAt = Instant.now();
    }

    public void withdrawSubmission() {
        this.status.validateTransitionTo(ArticleStatus.DRAFT);
        this.status = ArticleStatus.DRAFT;
        this.updatedAt = Instant.now();
    }

    public void claimForReview(User editor) {
        if (editor == null) {
            throw new IllegalArgumentException("Editor must not be null when claiming an article.");
        }
        this.status.validateTransitionTo(ArticleStatus.IN_REVIEW);
        this.status = ArticleStatus.IN_REVIEW;
        this.assignedEditor = editor;
        this.updatedAt = Instant.now();
    }

    public void claimForReview(Long editorId) {
        if (editorId == null) {
            throw new IllegalArgumentException("Editor id must not be null when claiming an article.");
        }
        this.status.validateTransitionTo(ArticleStatus.IN_REVIEW);
        this.status = ArticleStatus.IN_REVIEW;
        this.assignedEditor = new User(editorId);
        this.updatedAt = Instant.now();
    }

    public void unclaim() {
        this.status.validateTransitionTo(ArticleStatus.PENDING_REVIEW);
        this.status = ArticleStatus.PENDING_REVIEW;
        this.assignedEditor = null;
        this.updatedAt = Instant.now();
    }

    public void approveAndPublish(Long editorId, boolean breaking) {
        this.status.validateTransitionTo(ArticleStatus.PUBLISHED);
        Long currentEditorId = getAssignedEditorId();
        if (currentEditorId == null || !currentEditorId.equals(editorId)) {
            throw new InvalidWorkflowTransitionException(
                    "Article can only be approved by its assigned editor (assigned: " +
                            currentEditorId + ", requested by: " + editorId + ")."
            );
        }
        this.status = ArticleStatus.PUBLISHED;
        this.breaking = breaking;
        this.publishedAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void requestChanges(Long editorId, String feedbackNotes) {
        if (feedbackNotes == null || feedbackNotes.isBlank()) {
            throw new IllegalArgumentException("Feedback notes must not be blank when requesting changes.");
        }
        this.status.validateTransitionTo(ArticleStatus.CHANGES_REQUESTED);
        Long currentEditorId = getAssignedEditorId();
        if (currentEditorId == null || !currentEditorId.equals(editorId)) {
            throw new InvalidWorkflowTransitionException(
                    "Article changes can only be requested by its assigned editor (assigned: " +
                            currentEditorId + ", requested by: " + editorId + ")."
            );
        }
        this.status = ArticleStatus.CHANGES_REQUESTED;
        this.rejectionReason = feedbackNotes;
        this.updatedAt = Instant.now();
    }

    public void archive(Long editorId) {
        this.status.validateTransitionTo(ArticleStatus.ARCHIVED);
        this.status = ArticleStatus.ARCHIVED;
        this.updatedAt = Instant.now();
    }

    public Long getAssignedEditorId() {
        return assignedEditor != null ? assignedEditor.getId() : null;
    }

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getSanitizedContent() { return sanitizedContent; }
    public void setSanitizedContent(String sanitizedContent) { this.sanitizedContent = sanitizedContent; }

    public UUID getCoverImageId() { return coverImageId; }
    public void setCoverImageId(UUID coverImageId) { this.coverImageId = coverImageId; }

    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }

    public User getAuthor() { return author; }
    public void setAuthor(User author) { this.author = author; }

    public User getAssignedEditor() { return assignedEditor; }
    public void setAssignedEditor(User assignedEditor) { this.assignedEditor = assignedEditor; }

    public Locality getLocality() { return locality; }
    public void setLocality(Locality locality) { this.locality = locality; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public ArticleStatus getStatus() { return status; }
    public void setStatus(ArticleStatus status) { this.status = status; }

    public boolean isBreaking() { return breaking; }
    public void setBreaking(boolean breaking) { this.breaking = breaking; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public Long getVersion() { return version; }
    public void setVersion(Long version) { this.version = version; }

    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }

    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
