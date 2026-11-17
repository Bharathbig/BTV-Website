package com.btvnews.platform.publishing;

import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/articles")
@Tag(name = "Public News Feed", description = "Public news feed, bilingual search, and article detail endpoints")
public class PublicNewsController {

    private final PublicFeedService publicFeedService;

    public PublicNewsController(PublicFeedService publicFeedService) {
        this.publicFeedService = publicFeedService;
    }

    @GetMapping
    @Operation(summary = "Get published articles feed with bilingual filters, full-text search, and pagination")
    public ResponseEntity<PagedResponse<PublicArticleSummaryDto>> getArticles(
            @RequestParam(name = "locality", required = false) String locality,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "lang", required = false) String lang,
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "breaking", required = false) Boolean breaking,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "12") int size
    ) {
        PagedResponse<PublicArticleSummaryDto> response = publicFeedService.getPublicFeed(
                locality,
                category,
                lang,
                q,
                breaking,
                page,
                size
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get published article detail by unique slug")
    public ResponseEntity<PublicArticleDetailDto> getArticleBySlug(@PathVariable("slug") String slug) {
        PublicArticleDetailDto article = publicFeedService.getArticleBySlug(slug);
        return ResponseEntity.ok(article);
    }
}
