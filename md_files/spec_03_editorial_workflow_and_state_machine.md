# Spec 03: Editorial Module (State Machine, Optimistic Locking, Telugu Slug Generation, XSS Sanitization & Audit Trail)

## Objective
Build the core `editorial` module where Reporters create/edit/submit articles (in Telugu or English, with uploaded BLOB cover images and inline BLOB images) and Editors claim/approve/reject articles with full audit logging.

---

## 1. Domain Events (`editorial/events/`)
Create immutable Java records in `com.btvnews.platform.editorial.events`:
- `ArticlePublishedEvent(Long articleId, String slug, Long localityId, Long categoryId, Long authorId, Instant publishedAt)`
- `ArticleStatusChangedEvent(Long articleId, String title, Long targetUserId, String newStatus, String comments)`

---

## 2. State Machine & Domain Entities (`editorial/internal/domain/`)
1. **`ArticleStatus` Enum:**
   - Values: `DRAFT`, `PENDING_REVIEW`, `IN_REVIEW`, `CHANGES_REQUESTED`, `PUBLISHED`, `ARCHIVED`.
   - Allowed transitions:
     - `DRAFT` -> `PENDING_REVIEW`
     - `PENDING_REVIEW` -> `IN_REVIEW`, `DRAFT` (Reporter withdrawal)
     - `IN_REVIEW` -> `PUBLISHED`, `CHANGES_REQUESTED`, `PENDING_REVIEW` (Editor unclaim)
     - `CHANGES_REQUESTED` -> `DRAFT`, `PENDING_REVIEW`
     - `PUBLISHED` -> `ARCHIVED`
   - Method `validateTransitionTo(ArticleStatus target)` throws `InvalidWorkflowTransitionException` if disallowed.
2. **`Article` Entity:**
   - Maps to `articles` table, includes `@Version private Long version;`, `UUID coverImageId`, and `String languageCode` (`"te"` or `"en"`).
   - Helper method `getCoverImageUrl()` returns `coverImageId != null ? "/api/v1/public/images/" + coverImageId : null`.
   - Domain methods:
     - `updateDraftContent(title, summary, sanitizedContent, coverImageId, languageCode, localityId, categoryId)` — Only allowed in `DRAFT` or `CHANGES_REQUESTED`.
     - `submitForReview()` — Transitions to `PENDING_REVIEW`, sets `submittedAt = Instant.now()`, clears `rejectionReason`.
     - `withdrawSubmission()` — Transitions `PENDING_REVIEW` back to `DRAFT`.
     - `claimForReview(Long editorId)` — Transitions `PENDING_REVIEW` to `IN_REVIEW`, sets `assignedEditorId = editorId`.
     - `approveAndPublish(Long editorId, boolean breaking)` — Verifies `assignedEditorId.equals(editorId)`, transitions `IN_REVIEW` to `PUBLISHED`, sets `publishedAt = Instant.now()` and `breaking`.
     - `requestChanges(Long editorId, String feedbackNotes)` — Verifies `assignedEditorId.equals(editorId)` and non-blank `feedbackNotes`, transitions `IN_REVIEW` to `CHANGES_REQUESTED`, sets `rejectionReason`.
     - `archive(Long editorId)` — Transitions `PUBLISHED` to `ARCHIVED`.
3. **`ArticleWorkflowLog` Entity:**
   - Maps to `article_workflow_logs` table (`articleId`, `actorId`, `fromStatus`, `toStatus`, `actionType`, `comments`, `createdAt`).

---

## 3. Service Layer (`editorial/internal/service/EditorialWorkflowService.java`)
- **OWASP HTML Sanitizer Policy:**
  - Allow elements: `p, h2, h3, h4, ul, ol, li, strong, em, u, blockquote, a, img, figure, figcaption, br, span`.
  - Allow `https`, `http`, and relative URLs (`/api/v1/public/images/...`) on `img[src]` so inline BLOB images uploaded in the TipTap editor are preserved.
  - Strip all `<script>`, `<iframe>`, `onerror`, `onload`, and inline JS attributes.
- **Unicode & Telugu Safe Slug Generator:**
  - When a title contains Telugu characters (e.g., `"గాజువాకలో కొత్త మెట్రో ప్రాజెక్ట్"`), preserve Unicode letters/marks or fall back to `"news-" + epochMillis + "-" + shortUuid` if ASCII normalization strips the characters, ensuring slugs are never empty (`-a1b2c3`).

---

## 4. REST Controllers (`editorial/internal/web/`)

### `ReporterArticleController` (`/api/v1/reporter/articles`)
- `POST /api/v1/reporter/articles` — Accepts `UpsertArticleRequest(title, summary, rawHtmlContent, UUID coverImageId, String languageCode, Long localityId, Long categoryId)`.
- `PUT /api/v1/reporter/articles/{id}` — Update existing draft or `CHANGES_REQUESTED` article.
- `PATCH /api/v1/reporter/articles/{id}/submit` — Submit article for editorial review.
- `PATCH /api/v1/reporter/articles/{id}/withdraw` — Withdraw `PENDING_REVIEW` back to `DRAFT`.
- `GET /api/v1/reporter/articles` — Paginated list of the logged-in reporter's articles with optional `status` filter.
- `GET /api/v1/reporter/articles/{id}` — Detailed view including `coverImageId`, `coverImageUrl`, and full workflow audit log history (`List<WorkflowLogDto>`).

### `EditorWorkflowController` (`/api/v1/editor`)
- `GET /api/v1/editor/queue` — Paginated list of articles filtered by `status` (`PENDING_REVIEW`, `IN_REVIEW`) and optional `localityId`.
- `PATCH /api/v1/editor/articles/{id}/claim` — Claim an article for review.
- `POST /api/v1/editor/articles/{id}/approve` — Approve and publish (`ApproveArticleRequest(boolean breaking)`).
- `POST /api/v1/editor/articles/{id}/reject` — Request changes (`RejectArticleRequest(@NotBlank String feedbackNotes)`).
- `PATCH /api/v1/editor/articles/{id}/archive` — Unpublish/archive a published article.

---

## 5. Unit Tests (`EditorialWorkflowServiceTest.java`)
Write JUnit 5 + Mockito tests covering:
1. XSS `<script>` stripping while preserving Telugu Unicode text (`<p>విశాఖపట్నం వార్తలు</p>`) and relative BLOB image URLs (`<img src="/api/v1/public/images/..." />`).
2. Illegal transition rejection (`DRAFT` directly to `PUBLISHED` throws `InvalidWorkflowTransitionException`).
3. Complete lifecycle (`DRAFT` -> `PENDING_REVIEW` -> `IN_REVIEW` -> `CHANGES_REQUESTED` -> `PENDING_REVIEW` -> `IN_REVIEW` -> `PUBLISHED`).

## Verification Step
Run `cd backend && mvn test` and ensure all unit tests pass.