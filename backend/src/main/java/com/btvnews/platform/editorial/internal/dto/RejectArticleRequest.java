package com.btvnews.platform.editorial.internal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RejectArticleRequest(
        @NotBlank(message = "Feedback notes must not be blank when requesting changes")
        @Size(max = 1000, message = "Feedback notes must not exceed 1000 characters")
        String feedbackNotes
) {
}
