package com.btvnews.platform.media;

import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
public class MediaController {

    private final MediaStorageService mediaStorageService;
    private final ArticleImageRepository articleImageRepository;

    public MediaController(MediaStorageService mediaStorageService,
                           ArticleImageRepository articleImageRepository) {
        this.mediaStorageService = mediaStorageService;
        this.articleImageRepository = articleImageRepository;
    }

    @PostMapping(value = "/api/v1/media/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('ROLE_REPORTER', 'ROLE_EDITOR', 'ROLE_ADMIN')")
    public ImageUploadResponseDto uploadImage(@RequestParam("file") MultipartFile file) {
        return mediaStorageService.storeImage(file);
    }

    @GetMapping("/api/v1/public/images/{id}")
    public ResponseEntity<byte[]> getImage(@PathVariable UUID id) {
        ArticleImage image = articleImageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found: " + id));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, image.getContentType())
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000, immutable")
                .body(image.getImageData());
    }
}
