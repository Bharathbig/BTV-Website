# Spec 02: Shared Infrastructure, Media BLOB Storage API, JWT Security, Redis Cache & Global Exception Handling

## Objective
Implement the `shared`, `identity`, `taxonomy`, and `media` (PostgreSQL BLOB upload & streaming) modules in `backend/src/main/java/com/btvnews/platform/`.

---

## 1. Global Exception Handling (`shared/exception/`)
Create custom runtime exceptions and an RFC 7807 `@RestControllerAdvice`:
- `ResourceNotFoundException` (`404 NOT_FOUND`)
- `InvalidWorkflowTransitionException` (`409 CONFLICT`)
- `UnauthorizedActionException` (`403 FORBIDDEN`)
- `InvalidMediaFileException` (`400 BAD_REQUEST` for unsupported MIME types or oversized files)
- `GlobalExceptionHandler`:
  - Handles all custom exceptions above using `ProblemDetail.forStatusAndDetail(...)`.
  - Handles `MaxUploadSizeExceededException` (`413 PAYLOAD_TOO_LARGE` with message `"Image size exceeds the 5MB maximum limit."`).
  - Handles `ObjectOptimisticLockingFailureException` (`409 CONFLICT`).
  - Handles `MethodArgumentNotValidException` (`400 BAD_REQUEST` with a `Map<String, String>` `errors` property).

---

## 2. Database BLOB Image Module (`media/`)
1. **`ArticleImage` Entity (`media/ArticleImage.java`):**
   - Maps to `article_images` table (`UUID id`, `String fileName`, `String contentType`, ` Long fileSizeBytes`, `@JdbcTypeCode(SqlTypes.BINARY) @Column(name = "image_data", nullable = false) private byte[] imageData`, `Long uploadedBy`, `Instant createdAt`).
   - *Note:* In Hibernate 6 / Spring Boot 3.4, use `@JdbcTypeCode(SqlTypes.BINARY)` (or standard `byte[]` without `@Lob`) so PostgreSQL maps directly to `BYTEA` instead of `OID` Large Objects.
2. **`MediaStorageService` (`media/MediaStorageService.java`):**
   - Validates `MultipartFile`: must be non-empty, size <= 5MB, and `contentType` in `Set.of("image/jpeg", "image/png", "image/webp", "image/gif")`.
   - Saves `ArticleImage` to PostgreSQL and returns `ImageUploadResponseDto(UUID imageId, String imageUrl, String fileName, long size)` where `imageUrl` is `"/api/v1/public/images/" + id`.
3. **Controllers (`media/MediaController.java`):**
   - `POST /api/v1/media/upload` (Requires `ROLE_REPORTER`, `ROLE_EDITOR`, or `ROLE_ADMIN`, `consumes = MediaType.MULTIPART_FORM_DATA_VALUE`): Uploads image BLOB and returns `ImageUploadResponseDto`.
   - `GET /api/v1/public/images/{id}` (`permitAll()`): Fetches `ArticleImage` by UUID and returns `ResponseEntity<byte[]>` with `Content-Type` header set to `image.getContentType()` and `Cache-Control: public, max-age=31536000, immutable`.

---

## 3. Redis Distributed Cache Configuration (`shared/config/RedisCacheConfig.java`)
- Enable caching with `@EnableCaching`.
- Define cache constants:
  - `PUBLIC_FEED_CACHE = "public_feed"` (TTL: 5 minutes)
  - `ARTICLE_DETAIL_CACHE = "article_detail"` (TTL: 30 minutes)
  - `TAXONOMY_CACHE = "taxonomies"` (TTL: 6 hours)
- Configure `RedisCacheManager` using `GenericJackson2JsonRedisSerializer` registered with `JavaTimeModule`.

---

## 4. OpenAPI / Swagger Configuration (`shared/config/OpenApiConfig.java`)
- Configure `OpenAPI` bean with title `"BTVNews API"`, version `"1.0.0"`, and a `HTTP` `bearer` JWT `SecurityScheme` named `"bearerAuth"`.

---

## 5. JWT & Spring Security 6 (`shared/security/` & `identity/`)
1. **`CustomUserDetails`:** Implements `UserDetails`, storing `Long id`, `UUID publicId`, `String email`, `String fullName`, `String role`, and `Long assignedLocalityId`.
2. **`JwtService` & `JwtAuthenticationFilter`:** Validates `Bearer <token>` and populates `SecurityContextHolder`.
3. **`SecurityConfig`:**
   - Enable `@EnableMethodSecurity`, disable CSRF, set session to `STATELESS`, and configure CORS for `http://localhost:5173`.
   - Authorization rules:
     - `POST /api/v1/auth/**` -> `permitAll()`
     - `GET /api/v1/public/**` -> `permitAll()` (includes `/api/v1/public/images/{id}`)
     - `/swagger-ui/**`, `/swagger-ui.html`, `/api-docs/**`, `/actuator/health`, `/actuator/info` -> `permitAll()`
     - `/api/v1/media/upload` -> `hasAnyAuthority('ROLE_REPORTER', 'ROLE_EDITOR', 'ROLE_ADMIN')`
     - `/api/v1/reporter/**` -> `hasAnyAuthority('ROLE_REPORTER', 'ROLE_ADMIN')`
     - `/api/v1/editor/**` -> `hasAnyAuthority('ROLE_EDITOR', 'ROLE_ADMIN')`
     - Any other request -> `authenticated()`

---

## 6. Taxonomy Module (`taxonomy/`)
- Expose `name` and `nameTe` (Telugu name) in `LocalityDto` and `CategoryDto` via `GET /api/v1/public/taxonomies/localities` and `/categories`.

## Verification Step
Write a test verifying login and image BLOB upload/retrieval (`/api/v1/media/upload` -> `/api/v1/public/images/{id}`) and verify `mvn test` passes.