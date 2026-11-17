package com.btvnews.platform.media;

import java.util.UUID;

public record ImageUploadResponseDto(
        UUID imageId,
        String imageUrl,
        String fileName,
        long size
) {
}
