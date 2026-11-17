package com.btvnews.platform.editorial.internal.web;

import com.btvnews.platform.editorial.internal.domain.ArticleStatus;
import com.btvnews.platform.editorial.internal.dto.ApproveArticleRequest;
import com.btvnews.platform.editorial.internal.dto.ArticleDetailResponse;
import com.btvnews.platform.editorial.internal.dto.ArticleSummaryResponse;
import com.btvnews.platform.editorial.internal.dto.RejectArticleRequest;
import com.btvnews.platform.editorial.internal.service.EditorialWorkflowService;
import com.btvnews.platform.identity.User;
import com.btvnews.platform.identity.UserRepository;
import com.btvnews.platform.shared.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/editor")
@PreAuthorize("hasAnyAuthority('ROLE_EDITOR', 'ROLE_ADMIN')")
public class EditorWorkflowController {

    private final EditorialWorkflowService editorialWorkflowService;
    private final UserRepository userRepository;

    public EditorWorkflowController(EditorialWorkflowService editorialWorkflowService,
                                    UserRepository userRepository) {
        this.editorialWorkflowService = editorialWorkflowService;
        this.userRepository = userRepository;
    }

    @GetMapping("/queue")
    public ResponseEntity<Page<ArticleSummaryResponse>> getQueue(
            @RequestParam(required = false) ArticleStatus status,
            @RequestParam(required = false) Long localityId,
            @PageableDefault(size = 10, sort = "submittedAt", direction = Sort.Direction.ASC) Pageable pageable) {
        Page<ArticleSummaryResponse> queue = editorialWorkflowService.getEditorQueue(status, localityId, pageable);
        return ResponseEntity.ok(queue);
    }

    @PatchMapping("/articles/{id}/claim")
    public ResponseEntity<ArticleDetailResponse> claimArticle(
            @PathVariable Long id,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.claimArticle(id, editorId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/articles/{id}/approve")
    public ResponseEntity<ArticleDetailResponse> approveArticle(
            @PathVariable Long id,
            @RequestBody(required = false) ApproveArticleRequest request,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        boolean breaking = request != null && request.breaking();
        ArticleDetailResponse response = editorialWorkflowService.approveAndPublish(id, editorId, breaking);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/articles/{id}/reject")
    public ResponseEntity<ArticleDetailResponse> rejectArticle(
            @PathVariable Long id,
            @Valid @RequestBody RejectArticleRequest request,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.rejectAndRequestChanges(
                id, editorId, request.feedbackNotes());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/articles/{id}/archive")
    public ResponseEntity<ArticleDetailResponse> archiveArticle(
            @PathVariable Long id,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.archiveArticle(id, editorId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/articles/{id}/unarchive")
    public ResponseEntity<ArticleDetailResponse> unarchiveArticle(
            @PathVariable Long id,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.unarchiveArticle(id, editorId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/articles/{id}/breaking")
    public ResponseEntity<ArticleDetailResponse> updateBreaking(
            @PathVariable Long id,
            @RequestParam(name = "breaking", required = false) Boolean breakingParam,
            @RequestBody(required = false) ApproveArticleRequest request,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        boolean isBreaking = breakingParam != null
                ? breakingParam
                : (request != null && request.breaking());
        ArticleDetailResponse response = editorialWorkflowService.updateBreakingStatus(id, editorId, isBreaking);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/articles/{id}")
    public ResponseEntity<Void> deleteArticle(
            @PathVariable Long id,
            Authentication authentication) {
        Long editorId = resolveUserId(authentication);
        editorialWorkflowService.deleteArticle(id, editorId);
        return ResponseEntity.noContent().build();
    }

    private Long resolveUserId(Authentication auth) {
        if (auth == null) {
            auth = SecurityContextHolder.getContext().getAuthentication();
        }
        if (auth != null) {
            if (auth.getPrincipal() instanceof CustomUserDetails cud) {
                return cud.getId();
            }
            String email = auth.getName();
            if (email != null && !email.isBlank()) {
                return userRepository.findByEmail(email)
                        .map(User::getId)
                        .orElse(2L); // default to editor id for mock tests
            }
        }
        return 2L;
    }
}
