# Project: BTVNews (Production Modular Monolith)

## 1. Tech Stack & Exact Versions
- **Backend:** Java 21, Spring Boot 3.4.1, Spring Modulith 1.3.1, Spring Data JPA, Spring Security 6 (Stateless JWT), Spring Data Redis, Flyway, PostgreSQL 16, SpringDoc OpenAPI 2.7.0 (Swagger UI), Spring Boot Actuator, OWASP Java HTML Sanitizer (`20240325.1`), JUnit 5, Mockito, Google Jib (`3.4.4`).
- **Frontend:** React 18.3+, TypeScript 5.6+, Vite 6+, Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), React Router v6, Tailwind CSS, shadcn/ui, TipTap Rich Text Editor (`@tiptap/react`, `@tiptap/starter-kit`), Bilingual English + Telugu Phonetic Transliteration Engine, Google Fonts (`Noto Sans Telugu`), Lucide React, Zod + React Hook Form.
- **Infrastructure:** Docker Compose (PostgreSQL 16 + Redis 7), Multi-stage Nginx Dockerfile for React frontend.

## 2. Non-Negotiable Engineering Rules
1. **Zero Field Injection:** Always use constructor injection across all Spring components.
2. **Strict DTO Boundary:** Never return or accept JPA `@Entity` classes in `@RestController` methods. Use Java `record` DTOs with Jakarta Bean Validation (`@NotBlank`, `@NotNull`, `@Size`).
3. **Database Governance:** `spring.jpa.hibernate.ddl-auto` MUST be set to `validate`. `spring.jpa.open-in-view` MUST be set to `false`. All schema definitions belong strictly in Flyway SQL migrations (`src/main/resources/db/migration/`).
4. **Database Image BLOB Storage:** Store uploaded images in a dedicated `article_images` table using PostgreSQL `BYTEA` (`byte[]` in Java) so `SELECT` queries on the `articles` table never load heavy binary buffers into memory during feed pagination. Serve images via `GET /api/v1/public/images/{id}` with `Cache-Control: public, max-age=31536000, immutable`.
5. **Telugu & Unicode Support:** Use `simple` configuration alongside `english` in PostgreSQL `tsvector` (`to_tsvector('simple', ...)`) and configure UTF-8 slugs/transliteration so Telugu script (`తెలుగు`) titles, summaries, and bodies are indexed, searched, and rendered without garbled characters.
6. **Concurrency & State Machine:** `Article` entity MUST include `@Version` for optimistic locking. All workflow transitions (`DRAFT` -> `PENDING_REVIEW` -> `IN_REVIEW` -> `PUBLISHED` / `CHANGES_REQUESTED` -> `ARCHIVED`) MUST be enforced via domain methods on the `Article` entity and `ArticleStatus` enum.
7. **Global Error Handling:** All exceptions must be caught by `GlobalExceptionHandler` (`@RestControllerAdvice`) and returned as standard **RFC 7807 `ProblemDetail`** objects.
8. **Rich Text XSS Sanitization:** Every article body submitted by a reporter MUST be sanitized server-side using OWASP Java HTML Sanitizer before saving to PostgreSQL, preserving Unicode Telugu characters and internal `/api/v1/public/images/{id}` image URLs.
9. **Verification Gate:** After completing each specification file, execute the verification command (`mvn clean test` for backend, `npm run build` for frontend) in the terminal and fix all errors before moving to the next specification.

## 3. Execution Order
Read and execute the specification files in `./specs/` strictly in numerical order:
1. `specs/01-architecture-and-db.md`
2. `specs/02-backend-security-shared.md`
3. `specs/03-backend-editorial-core.md`
4. `specs/04-backend-public-feed.md`
5. `specs/05-frontend-react-shadcn.md`