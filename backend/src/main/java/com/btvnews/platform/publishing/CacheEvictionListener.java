package com.btvnews.platform.publishing;

import com.btvnews.platform.editorial.events.ArticlePublishedEvent;
import com.btvnews.platform.editorial.events.ArticleStatusChangedEvent;
import com.btvnews.platform.shared.config.RedisCacheConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class CacheEvictionListener {

    private static final Logger log = LoggerFactory.getLogger(CacheEvictionListener.class);

    private final CacheManager cacheManager;

    public CacheEvictionListener(CacheManager cacheManager) {
        this.cacheManager = cacheManager;
    }

    @EventListener
    @Caching(evict = {
            @CacheEvict(value = RedisCacheConfig.PUBLIC_FEED_CACHE, allEntries = true),
            @CacheEvict(value = RedisCacheConfig.ARTICLE_DETAIL_CACHE, key = "#event.slug")
    })
    public void onArticlePublished(ArticlePublishedEvent event) {
        log.info("Article published event received for slug: [{}]. Evicting public caches.", event.slug());
        if (cacheManager != null) {
            Cache feedCache = cacheManager.getCache(RedisCacheConfig.PUBLIC_FEED_CACHE);
            if (feedCache != null) {
                feedCache.clear();
            }
            Cache detailCache = cacheManager.getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE);
            if (detailCache != null && event.slug() != null) {
                detailCache.evict(event.slug());
            }
        }
    }

    @EventListener
    public void onArticleStatusChanged(ArticleStatusChangedEvent event) {
        if ("ARCHIVED".equalsIgnoreCase(event.newStatus())) {
            log.info("Article archived event received for articleId: [{}]. Evicting public caches.", event.articleId());
            if (cacheManager != null) {
                Cache feedCache = cacheManager.getCache(RedisCacheConfig.PUBLIC_FEED_CACHE);
                if (feedCache != null) {
                    feedCache.clear();
                }
                Cache detailCache = cacheManager.getCache(RedisCacheConfig.ARTICLE_DETAIL_CACHE);
                if (detailCache != null) {
                    detailCache.clear();
                }
            }
        }
    }
}
