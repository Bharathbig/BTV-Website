package com.btvnews.platform.editorial.internal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UpsertArticleRequest(
        @NotBlank(message = "Title must not be blank")
        @Size(max = 300, message = "Title must not exceed 300 characters")
        String title,

        @NotBlank(message = "Summary must not be blank")
        @Size(max = 800, message = "Summary must not exceed 800 characters")
        String summary,

        @NotBlank(message = "Content must not be blank")
        String rawHtmlContent,

        UUID coverImageId,

        String languageCode,

        @NotNull(message = "Locality id must not be null")
        Long localityId,

        @NotNull(message = "Category id must not be null")
        Long categoryId
) {
}
