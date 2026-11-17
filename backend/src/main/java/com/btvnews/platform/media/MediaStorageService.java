package com.btvnews.platform.media;

import com.btvnews.platform.shared.exception.InvalidMediaFileException;
import com.btvnews.platform.shared.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.Set;

@Service
public class MediaStorageService {

    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024; // 5MB
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif");

    private final ArticleImageRepository articleImageRepository;

    public MediaStorageService(ArticleImageRepository articleImageRepository) {
        this.articleImageRepository = articleImageRepository;
    }

    @Transactional
    public ImageUploadResponseDto storeImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidMediaFileException("File must not be empty.");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new InvalidMediaFileException("Image size exceeds the 5MB maximum limit.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new InvalidMediaFileException(
                    "Unsupported image type. Allowed: image/jpeg, image/png, image/webp, image/gif.");
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Long uploadedBy = null;
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
            uploadedBy = userDetails.getId();
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new InvalidMediaFileException("Failed to read file data: " + e.getMessage());
        }

        ArticleImage image = new ArticleImage();
        image.setFileName(file.getOriginalFilename());
        image.setContentType(contentType);
        image.setFileSizeBytes(file.getSize());
        image.setImageData(bytes);
        image.setUploadedBy(uploadedBy);
        image.setCreatedAt(Instant.now());

        ArticleImage saved = articleImageRepository.save(image);

        return new ImageUploadResponseDto(
                saved.getId(),
                "/api/v1/public/images/" + saved.getId(),
                saved.getFileName(),
                saved.getFileSizeBytes()
        );
    }
}
