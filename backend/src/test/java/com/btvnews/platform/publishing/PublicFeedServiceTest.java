package com.btvnews.platform.publishing;

import com.btvnews.platform.editorial.events.ArticlePublishedEvent;
import com.btvnews.platform.editorial.events.ArticleStatusChangedEvent;
import com.btvnews.platform.publishing.dto.PagedResponse;
import com.btvnews.platform.publishing.dto.PublicArticleDetailDto;
import com.btvnews.platform.publishing.dto.PublicArticleSummaryDto;
import com.btvnews.platform.shared.config.RedisCacheConfig;
import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PublicFeedServiceTest {

    @Mock
    private PublicArticleQueryRepository queryRepository;

    @Mock
    private CacheManager cacheManager;

    @Mock
    private Cache publicFeedCache;

    @Mock
    private Cache articleDetailCache;

    private PublicFeedService publicFeedService;
    private CacheEvictionListener cacheEvictionListener;

    @BeforeEach
    void setUp() {
        publicFeedService = new PublicFeedService(queryRepository);
        cacheEvictionListener = new CacheEvictionListener(cacheManager);
    }

    @Test
    @DisplayName("PublicFeedService.getPublicFeed: delegates to queryRepository.findFeed and returns PagedResponse")
    void shouldGetPublicFeedFromRepository() {
        UUID coverId = UUID.randomUUID();
        PublicArticleSummaryDto summary = new PublicArticleSummaryDto(
                1L,
                "amaravati-crda-update",
                "అమరావతి సీఆర్‌డీఏ కీలక నిర్ణయం",
                "రాజధాని పరిధిలో రైతులకు ప్లాట్ల కేటాయింపు ప్రక్రియ వేగవంతం.",
                coverId,
                null,
                "te",
                "వెంకటేశ్వర్లు",
                "Amaravati",
                "అమరావతి",
                "amaravati",
                "Governance",
                "పాలన",
                "governance",
                false,
                Instant.now()
        );

        PagedResponse<PublicArticleSummaryDto> expectedResponse = PagedResponse.of(
                List.of(summary),
                0,
                12,
                1L
        );

        when(queryRepository.findFeed("amaravati", "governance", "te", "సీఆర్‌డీఏ", false, 0, 12))
                .thenReturn(expectedResponse);

        PagedResponse<PublicArticleSummaryDto> actual = publicFeedService.getPublicFeed(
                "amaravati", "governance", "te", "సీఆర్‌డీఏ", false, 0, 12);

        assertThat(actual).isNotNull();
        assertThat(actual.totalElements()).isEqualTo(1L);
        assertThat(actual.content()).hasSize(1);
        assertThat(actual.content().get(0).title()).isEqualTo("అమరావతి సీఆర్‌డీఏ కీలక నిర్ణయం");
        assertThat(actual.content().get(0).coverImageUrl()).isEqualTo("/api/v1/public/images/" + coverId);

        verify(queryRepository).findFeed("amaravati", "governance", "te", "సీఆర్‌డీఏ", false, 0, 12);
    }

    @Test
    @DisplayName("PublicFeedService.getArticleBySlug: returns detail when article exists")
    void shouldReturnArticleDetailWhenSlugExists() {
        UUID coverId = UUID.randomUUID();
        PublicArticleDetailDto detail = new PublicArticleDetailDto(
                10L,
                "polavaram-project-status",
                "పోలవరం ప్రాజెక్టు తాజా స్థితిగతులు",
                "డయాఫ్రమ్ వాల్ నిర్మాణ పనులు పరిశీలించిన అధికారులు.",
                "<p>పోలవరం ప్రాజెక్టు పనులను త్వరితగతిన పూర్తి చేయడానికి చర్యలు చేపట్టారు.</p>",
                coverId,
                null,
                "te",
                "నాగేశ్వరరావు",
                "శ్రీనివాస్",
                "Rajahmundry",
                "రాజమండ్రి",
                "rajahmundry",
                "Irrigation",
                "సాగునీరు",
                "irrigation",
                true,
                Instant.now(),
                Instant.now()
        );

        when(queryRepository.findDetailBySlug("polavaram-project-status"))
                .thenReturn(Optional.of(detail));

        PublicArticleDetailDto actual = publicFeedService.getArticleBySlug("polavaram-project-status");

        assertThat(actual).isNotNull();
        assertThat(actual.id()).isEqualTo(10L);
        assertThat(actual.slug()).isEqualTo("polavaram-project-status");
        assertThat(actual.title()).isEqualTo("పోలవరం ప్రాజెక్టు తాజా స్థితిగతులు");
        assertThat(actual.coverImageUrl()).isEqualTo("/api/v1/public/images/" + coverId);
        assertThat(actual.breaking()).isTrue();

        verify(queryRepository).findDetailBySlug("polavaram-project-status");
    }

    @Test
    @DisplayName("PublicFeedService.getArticleBySlug: throws ResourceNotFoundException when slug does not exist")
    void shouldThrowExceptionWhenArticleNotFound() {
        when(queryRepository.findDetailBySlug("non-existent"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> publicFeedService.getArticleBySlug("non-existent"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Article not found with slug: non-existent");

        verify(queryRepository).findDetailBySlug("non-existent");
    }

    @Test
    @DisplayName("CacheEvictionListener: evicts public feed and article detail caches on ArticlePublishedEvent")
    void shouldEvictCachesOnArticlePublishedEvent() {
        when(cacheManager.getCache(RedisCacheConfig.PUBLIC_FEED_CACHE)).thenReturn(publicFeedCache);
        when(cacheManager.getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE)).thenReturn(articleDetailCache);

        ArticlePublishedEvent event = new ArticlePublishedEvent(
                100L,
                "vijayawada-flood-update",
                1L,
                1L,
                5L,
                Instant.now()
        );

        cacheEvictionListener.onArticlePublished(event);

        verify(cacheManager).getCache(RedisCacheConfig.PUBLIC_FEED_CACHE);
        verify(publicFeedCache).clear();
        verify(cacheManager).getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE);
        verify(articleDetailCache).evict("vijayawada-flood-update");
    }

    @Test
    @DisplayName("CacheEvictionListener: evicts public caches when article is archived")
    void shouldEvictCachesOnArticleArchivedEvent() {
        when(cacheManager.getCache(RedisCacheConfig.PUBLIC_FEED_CACHE)).thenReturn(publicFeedCache);
        when(cacheManager.getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE)).thenReturn(articleDetailCache);

        ArticleStatusChangedEvent event = new ArticleStatusChangedEvent(
                100L,
                "vijayawada-flood-update",
                5L,
                "ARCHIVED",
                "Archived by editor"
        );

        cacheEvictionListener.onArticleStatusChanged(event);

        verify(cacheManager).getCache(RedisCacheConfig.PUBLIC_FEED_CACHE);
        verify(publicFeedCache).clear();
        verify(cacheManager).getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE);
        verify(articleDetailCache).clear();
    }
}
