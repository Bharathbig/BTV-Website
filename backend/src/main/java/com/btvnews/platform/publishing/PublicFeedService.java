package com.btvnews.platform.publishing;

import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import com.btvnews.platform.shared.config.RedisCacheConfig;
import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicFeedService {

    private final PublicArticleQueryRepository queryRepository;

    public PublicFeedService(PublicArticleQueryRepository queryRepository) {
        this.queryRepository = queryRepository;
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = RedisCacheConfig.PUBLIC_FEED_CACHE,
            key = "#localitySlug + '-' + #categorySlug + '-' + #languageCode + '-' + #searchQuery + '-' + #breaking + '-' + #page + '-' + #size"
    )
    public PagedResponse<PublicArticleSummaryDto> getPublicFeed(
            String localitySlug,
            String categorySlug,
            String languageCode,
            String searchQuery,
            Boolean breaking,
            int page,
            int size
    ) {
        return queryRepository.findFeed(
                localitySlug,
                categorySlug,
                languageCode,
                searchQuery,
                breaking,
                page,
                size
        );
    }

    @Transactional(readOnly = true)
    @Cacheable(value = RedisCacheConfig.ARTICLE_DETAIL_CACHE, key = "#slug")
    public PublicArticleDetailDto getArticleBySlug(String slug) {
        return queryRepository.findDetailBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found with slug: " + slug));
    }
}
