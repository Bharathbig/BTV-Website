package com.btvnews.platform.editorial.internal.web;

import com.btvnews.platform.editorial.internal.domain.ArticleStatus;
import com.btvnews.platform.editorial.internal.dto.ArticleDetailResponse;
import com.btvnews.platform.editorial.internal.dto.ArticleSummaryResponse;
import com.btvnews.platform.editorial.internal.dto.UpsertArticleRequest;
import com.btvnews.platform.editorial.internal.service.EditorialWorkflowService;
import com.btvnews.platform.identity.User;
import com.btvnews.platform.identity.UserRepository;
import com.btvnews.platform.shared.security.CustomUserDetails;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reporter/articles")
@PreAuthorize("hasAnyAuthority('ROLE_REPORTER', 'ROLE_ADMIN')")
public class ReporterArticleController {

    private final EditorialWorkflowService editorialWorkflowService;
    private final UserRepository userRepository;

    public ReporterArticleController(EditorialWorkflowService editorialWorkflowService,
                                     UserRepository userRepository) {
        this.editorialWorkflowService = editorialWorkflowService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<ArticleDetailResponse> createDraft(
            @Valid @RequestBody UpsertArticleRequest request,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.createDraft(request, authorId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ArticleDetailResponse> updateDraft(
            @PathVariable Long id,
            @Valid @RequestBody UpsertArticleRequest request,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.updateDraft(id, request, authorId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<ArticleDetailResponse> submitForReview(
            @PathVariable Long id,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.submitForReview(id, authorId);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/withdraw")
    public ResponseEntity<ArticleDetailResponse> withdrawSubmission(
            @PathVariable Long id,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        ArticleDetailResponse response = editorialWorkflowService.withdrawSubmission(id, authorId);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Page<ArticleSummaryResponse>> getReporterArticles(
            @RequestParam(required = false) ArticleStatus status,
            @PageableDefault(size = 10, sort = "updatedAt", direction = Sort.Direction.DESC) Pageable pageable,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        Page<ArticleSummaryResponse> page = editorialWorkflowService.getReporterArticles(authorId, status, pageable);
        return ResponseEntity.ok(page);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ArticleDetailResponse> getArticleDetail(
            @PathVariable Long id,
            Authentication authentication) {
        Long authorId = resolveUserId(authentication);
        boolean isAdmin = isAdmin(authentication);
        ArticleDetailResponse response = editorialWorkflowService.getReporterArticleDetail(id, authorId, isAdmin);
        return ResponseEntity.ok(response);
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
                        .orElse(1L);
            }
        }
        return 1L;
    }

    private boolean isAdmin(Authentication auth) {
        if (auth == null) {
            auth = SecurityContextHolder.getContext().getAuthentication();
        }
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
