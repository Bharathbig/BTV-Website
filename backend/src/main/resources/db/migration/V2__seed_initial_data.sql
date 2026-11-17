-- V2: Seed Initial Data
-- BTVNews Platform - Bilingual (Telugu + English) Localities, Categories, and Demo Users

-- Localities (4 bilingual entries)
INSERT INTO localities (name, name_te, district, state, slug, active)
VALUES
    ('Visakhapatnam - Gajuwaka', 'విశాఖపట్నం - గాజువాక', 'Visakhapatnam', 'Andhra Pradesh', 'visakhapatnam-gajuwaka', TRUE),
    ('Vijayawada Central', 'విజయవాడ సెంట్రల్', 'Krishna', 'Andhra Pradesh', 'vijayawada-central', TRUE),
    ('Hyderabad - Hitec City', 'హైదరాబాద్ - హైటెక్ సిటీ', 'Hyderabad', 'Telangana', 'hyderabad-hitec-city', TRUE),
    ('Chennai Central', 'చెన్నై సెంట్రల్', 'Chennai', 'Tamil Nadu', 'chennai-central', TRUE);

-- Categories (5 bilingual entries)
INSERT INTO categories (name, name_te, slug, display_order, active)
VALUES
    ('Civic Issues', 'ప్రజా సమస్యలు', 'civic-issues', 1, TRUE),
    ('Infrastructure', 'మౌలిక సదుపాయాలు', 'infrastructure', 2, TRUE),
    ('Politics', 'రాజకీయాలు', 'politics', 3, TRUE),
    ('Weather & Agriculture', 'వాతావరణం & వ్యవసాయం', 'weather-agriculture', 4, TRUE),
    ('Sports & Cinema', 'క్రీడలు & సినిమా', 'sports-cinema', 5, TRUE);

-- Users (3 demo accounts — BCrypt hash for Password@123)
-- Hash: $2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a
INSERT INTO users (email, password_hash, full_name, role, assigned_locality_id, active)
VALUES
    ('reporter@btvnews.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Ramesh Naidu', 'ROLE_REPORTER', 1, TRUE),
    ('editor@btvnews.com',   '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'Srinivas Rao',      'ROLE_EDITOR',   1, TRUE),
    ('admin@btvnews.com',    '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'System Administrator', 'ROLE_ADMIN', 1, TRUE);
