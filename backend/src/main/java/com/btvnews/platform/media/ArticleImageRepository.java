package com.btvnews.platform.media;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ArticleImageRepository extends JpaRepository<ArticleImage, UUID> {
}
