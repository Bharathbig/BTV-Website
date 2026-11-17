# Spec 04: Publishing Module (Read-Optimized Queries, Telugu + English Full-Text Search & Redis Cache Eviction)

## Objective
Build the high-throughput `publishing` module for public readers, serving `coverImageUrl` pointing to `/api/v1/public/images/{coverImageId}`, supporting both Telugu and English search queries, and automatically evicting Redis caches when an Editor publishes or archives an article.

---

## 1. Public Read DTOs (`publishing/dto/`)
Create Java `record` DTOs:
- `PublicArticleSummaryDto(Long id, String slug, String title, String summary, UUID coverImageId, String coverImageUrl, String languageCode, String authorName, String localityName, String localityNameTe, String localitySlug, String categoryName, String categoryNameTe, String categorySlug, boolean breaking, Instant publishedAt)`
- `PublicArticleDetailDto(Long id, String slug, String title, String summary, String sanitizedContent, UUID coverImageId, String coverImageUrl, String languageCode, String authorName, String editorName, String localityName, String localityNameTe, String localitySlug, String categoryName, String categoryNameTe, String categorySlug, boolean breaking, Instant publishedAt, Instant updatedAt)`
- `PagedResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages, boolean last)`

---

## 2. Optimized Query Repository (`publishing/PublicArticleQueryRepository.java`)
Write explicit queries that join `articles`, `users` (author/editor), `localities`, and `categories` in a **single query** (zero N+1 queries) and never join `article_images.image_data` (only read `a.cover_image_id` to construct `/api/v1/public/images/{coverImageId}`):
1. **Filtered Feed Query:** Filters by `status = 'PUBLISHED'`, optional `localitySlug`, optional `categorySlug`, optional `languageCode` (`te` or `en`), and optional `breaking` flag, ordered by `a.published_at DESC`.
2. **Bilingual (Telugu + English) Full-Text Search Query:**
   Use `plainto_tsquery('simple', :searchQuery)` so both Telugu script searches (e.g., `గాజువాక`) and English searches match against `a.search_vector`:
   ```sql
   WHERE a.status = 'PUBLISHED'
     AND (
       a.search_vector @@ plainto_tsquery('simple', :searchQuery)
       OR a.title ILIKE CONCAT('%', :searchQuery, '%')
     )
   ```
3. **Single Article by Slug Query:** Fetches `PublicArticleDetailDto` by `slug` where `status = 'PUBLISHED'`.

---

## 3. Caching & Event-Driven Eviction (`publishing/PublicFeedService.java` & `CacheEvictionListener.java`)
1. Annotate `getPublicFeed(...)` with `@Cacheable(value = RedisCacheConfig.PUBLIC_FEED_CACHE)`.
2. Annotate `getArticleBySlug(slug)` with `@Cacheable(value = RedisCacheConfig.ARTICLE_DETAIL_CACHE, key = "#slug")`.
3. Create `CacheEvictionListener` listening to `ArticlePublishedEvent` that evicts `PUBLIC_FEED_CACHE` (`allEntries = true`) and `ARTICLE_DETAIL_CACHE`.

---

## 4. Public Controller (`publishing/PublicNewsController.java`)
- `GET /api/v1/public/articles` — Query params: `locality` (slug), `category` (slug), `lang` (`te` or `en`), `q` (Telugu or English search keyword), `breaking` (boolean), `page` (default `0`), `size` (default `12`).
- `GET /api/v1/public/articles/{slug}` — Returns `PublicArticleDetailDto`.

## Verification Step
Run `cd backend && mvn clean test` and verify the application starts cleanly and serves `/api/v1/public/articles` and `/swagger-ui.html`.