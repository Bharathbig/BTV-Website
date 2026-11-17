package com.btvnews.platform.media;

import com.btvnews.platform.shared.exception.InvalidMediaFileException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MediaStorageServiceTest {

    @Mock
    private ArticleImageRepository articleImageRepository;

    private MediaStorageService mediaStorageService;

    @BeforeEach
    void setUp() {
        mediaStorageService = new MediaStorageService(articleImageRepository);
    }

    @Test
    @DisplayName("Should successfully store valid image file")
    void shouldStoreValidImage() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "photo.webp", "image/webp", new byte[]{1, 2, 3, 4, 5});

        when(articleImageRepository.save(any(ArticleImage.class))).thenAnswer(invocation -> {
            ArticleImage img = invocation.getArgument(0);
            return img;
        });

        ImageUploadResponseDto response = mediaStorageService.storeImage(file);

        assertThat(response).isNotNull();
        assertThat(response.fileName()).isEqualTo("photo.webp");
        assertThat(response.size()).isEqualTo(5L);
        assertThat(response.imageUrl()).startsWith("/api/v1/public/images/");
    }

    @Test
    @DisplayName("Should reject empty file")
    void shouldRejectEmptyFile() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "empty.jpg", "image/jpeg", new byte[0]);

        assertThatThrownBy(() -> mediaStorageService.storeImage(file))
                .isInstanceOf(InvalidMediaFileException.class)
                .hasMessageContaining("File must not be empty");
    }

    @Test
    @DisplayName("Should reject unsupported MIME type")
    void shouldRejectUnsupportedMimeType() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "script.pdf", "application/pdf", new byte[]{1, 2, 3});

        assertThatThrownBy(() -> mediaStorageService.storeImage(file))
                .isInstanceOf(InvalidMediaFileException.class)
                .hasMessageContaining("Unsupported image type");
    }

    @Test
    @DisplayName("Should reject files larger than 5MB")
    void shouldRejectOversizedFile() {
        byte[] oversized = new byte[5 * 1024 * 1024 + 1];
        MockMultipartFile file = new MockMultipartFile(
                "file", "huge.png", "image/png", oversized);

        assertThatThrownBy(() -> mediaStorageService.storeImage(file))
                .isInstanceOf(InvalidMediaFileException.class)
                .hasMessageContaining("Image size exceeds the 5MB maximum limit");
    }
}
