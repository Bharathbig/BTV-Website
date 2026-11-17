-- V1: Initial PostgreSQL Schema
-- BTVNews Platform - Production Schema with BLOB Image Storage and Telugu Unicode Support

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
