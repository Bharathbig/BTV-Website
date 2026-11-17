# Spec 01: Workspace Setup, Docker Infrastructure & PostgreSQL Schema (with BLOB Image Storage & Telugu Support)

## Objective
Initialize the project workspace with `docker-compose.yml` (PostgreSQL 16 + Redis 7), create the `backend/` Spring Boot 3.4 Maven project with Jib containerization, configure `application.yml` (including multipart file upload limits for BLOB images), and write Flyway migrations `V1` (schema with `article_images` BLOB table and Telugu-compatible `tsvector`) and `V2` (seed data).

---

## 1. Root `docker-compose.yml`
Create `docker-compose.yml` in the workspace root:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: btvnews-postgres
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: btvnews_db
      POSTGRES_USER: btvnews
      POSTGRES_PASSWORD: btvnews_secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U btvnews -d btvnews_db"]
      interval: 5s
      timeout: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    container_name: btvnews-redis
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  pgdata:
  redisdata:
```

---

## 2. Backend `pom.xml` (`backend/pom.xml`)
Create `backend/pom.xml` with:
- Parent: `org.springframework.boot:spring-boot-starter-parent:3.4.1`
- GroupId: `com.btvnews`, ArtifactId: `btvnews`, Version: `1.0.0`, Java: `21`
- Dependencies:
  - `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `spring-boot-starter-security`, `spring-boot-starter-data-redis`, `spring-boot-starter-cache`, `spring-boot-starter-actuator`
  - `org.springframework.modulith:spring-modulith-starter-core:1.3.1`, `org.springframework.modulith:spring-modulith-starter-jpa:1.3.1`
  - `org.postgresql:postgresql` (runtime), `org.flywaydb:flyway-core`, `org.flywaydb:flyway-database-postgresql`
  - `io.jsonwebtoken:jjwt-api:0.12.6`, `jjwt-impl:0.12.6`, `jjwt-jackson:0.12.6`
  - `org.springdoc:springdoc-openapi-starter-webmvc-ui:2.7.0`
  - `com.googlecode.owasp-java-html-sanitizer:owasp-java-html-sanitizer:20240325.1`
  - Test dependencies: `spring-boot-starter-test`, `spring-security-test`, `spring-modulith-starter-test`
- Build Plugins:
  - `spring-boot-maven-plugin`
  - `com.google.cloud.tools:jib-maven-plugin:3.4.4` configured with base image `eclipse-temurin:21-jre-alpine` and target image `btvnews/backend-service:1.0.0`.

---

## 3. Application Configuration (`backend/src/main/resources/application.yml`)
Configure multipart limits (max 5MB per image) and UTF-8 encoding for Telugu script:

```yaml
server:
  port: 8080
  servlet:
    encoding:
      charset: UTF-8
      enabled: true
      force: true

spring:
  application:
    name: btvnews
  servlet:
    multipart:
      enabled: true
      max-file-size: 5MB
      max-request-size: 6MB
  datasource:
    url: jdbc:postgresql://localhost:5432/btvnews_db
    username: btvnews
    password: btvnews_secret
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        format_sql: true
        jdbc:
          time_zone: UTC
  flyway:
    enabled: true
    locations: classpath:db/migration
  data:
    redis:
      host: localhost
      port: 6379
      timeout: 2000ms
  cache:
    type: redis

app:
  jwt:
    secret: "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970"
    expiration-ms: 86400000 # 24 hours
  cors:
    allowed-origins: "http://localhost:5173,http://localhost:3000"

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,caches
  endpoint:
    health:
      show-details: always

springdoc:
  api-docs:
    path: /api-docs
  swagger-ui:
    path: /swagger-ui.html
    operationsSorter: method
```

---

## 4. Flyway Schema (`backend/src/main/resources/db/migration/V1__init_postgres_schema.sql`)
Notice two critical production features:
1. **`article_images` table:** Stores image binary data (`BYTEA` BLOB) separately from `articles` so listing 20 articles on the homepage never loads megabytes of binary image bytes into the database buffer pool unless the browser requests `/api/v1/public/images/{id}`.
2. **Bilingual `search_vector` (`simple` + `english`):** The `'simple'` dictionary tokenizes Telugu Unicode words accurately by whitespace/punctuation without stripping non-ASCII characters.

```sql
CREATE TABLE localities (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_te VARCHAR(150), -- Optional Telugu display name (e.g., విశాఖపట్నం)
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    name_te VARCHAR(120), -- Optional Telugu display name (e.g., రాజకీయాలు)
    slug VARCHAR(100) NOT NULL UNIQUE,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    public_id UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL,
    assigned_locality_id BIGINT REFERENCES localities(id),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_role_locality ON users(role, assigned_locality_id);

-- Dedicated BLOB Storage Table for Cover Images and Inline Editor Images
CREATE TABLE article_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(80) NOT NULL, -- image/jpeg, image/png, image/webp
    file_size_bytes BIGINT NOT NULL,
    image_data BYTEA NOT NULL,         -- Binary BLOB storage in PostgreSQL
    uploaded_by BIGINT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE articles (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(220) NOT NULL UNIQUE,
    title VARCHAR(300) NOT NULL,
    summary VARCHAR(800) NOT NULL,
    sanitized_content TEXT NOT NULL,
    cover_image_id UUID REFERENCES article_images(id) ON DELETE SET NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'te', -- 'te' (Telugu) or 'en' (English)
    author_id BIGINT NOT NULL REFERENCES users(id),
    assigned_editor_id BIGINT REFERENCES users(id),
    locality_id BIGINT NOT NULL REFERENCES localities(id),
    category_id BIGINT NOT NULL REFERENCES categories(id),
    status VARCHAR(30) NOT NULL,
    is_breaking BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason VARCHAR(1000),
    version BIGINT NOT NULL DEFAULT 0,
    submitted_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Supports both Telugu Unicode tokens ('simple') and English stemming ('english')
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('simple', coalesce(summary, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(summary, '')), 'B')
    ) STORED
);

CREATE INDEX idx_articles_published_locality ON articles (locality_id, published_at DESC) WHERE status = 'PUBLISHED';
CREATE INDEX idx_articles_published_category ON articles (category_id, published_at DESC) WHERE status = 'PUBLISHED';
CREATE INDEX idx_articles_editor_queue ON articles (locality_id, submitted_at ASC) WHERE status IN ('PENDING_REVIEW', 'IN_REVIEW');
CREATE INDEX idx_articles_reporter_dashboard ON articles (author_id, status, updated_at DESC);
CREATE INDEX idx_articles_search_gin ON articles USING GIN (search_vector);

CREATE TABLE article_workflow_logs (
    id BIGSERIAL PRIMARY KEY,
    article_id BIGINT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    actor_id BIGINT NOT NULL REFERENCES users(id),
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    action_type VARCHAR(40) NOT NULL,
    comments VARCHAR(1000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workflow_article ON article_workflow_logs(article_id, created_at DESC);
```

---

## 5. Seed Data (`backend/src/main/resources/db/migration/V2__seed_initial_data.sql`)
Seed initial bilingual localities, categories, and 3 demo accounts (all using BCrypt hash for `Password@123` -> `$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a`):
- Localities:
  - `Visakhapatnam - Gajuwaka` (`name_te`: `'విశాఖపట్నం - గాజువాక'`, `slug`: `'visakhapatnam-gajuwaka'`)
  - `Vijayawada Central` (`name_te`: `'విజయవాడ సెంట్రల్'`, `slug`: `'vijayawada-central'`)
  - `Hyderabad - Hitec City` (`name_te`: `'హైదరాబాద్ - హైటెక్ సిటీ'`, `slug`: `'hyderabad-hitec-city'`)
  - `Chennai Central` (`name_te`: `'చెన్నై సెంట్రల్'`, `slug`: `'chennai-central'`)
- Categories:
  - `Civic Issues` (`name_te`: `'ప్రజా సమస్యలు'`, `slug`: `'civic-issues'`)
  - `Infrastructure` (`name_te`: `'మౌలిక సదుపాయాలు'`, `slug`: `'infrastructure'`)
  - `Politics` (`name_te`: `'రాజకీయాలు'`, `slug`: `'politics'`)
  - `Weather & Agriculture` (`name_te`: `'వాతావరణం & వ్యవసాయం'`, `slug`: `'weather-agriculture'`)
  - `Sports & Cinema` (`name_te`: `'క్రీడలు & సినిమా'`, `slug`: `'sports-cinema'`)
- Users:
  - `reporter@btvnews.com` (`ROLE_REPORTER`, Full Name: `Ramesh Naidu`, Locality: `1`)
  - `editor@btvnews.com` (`ROLE_EDITOR`, Full Name: `Srinivas Rao`, Locality: `1`)
  - `admin@btvnews.com` (`ROLE_ADMIN`, Full Name: `System Administrator`, Locality: `1`)

## Verification Step
1. Start Docker services: `docker compose up -d`
2. Run `cd backend && mvn test` to verify Flyway executes `V1` and `V2` cleanly.