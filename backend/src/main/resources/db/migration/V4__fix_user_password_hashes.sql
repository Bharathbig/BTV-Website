-- V4: Fix demo user password hashes for Password@123
UPDATE users
SET password_hash = '$2a$10$DhwwBhJQxY39d54KoX6qreXLa.ZzuS.bWL1nbxg/ZRe2.0qDZkKU2';
