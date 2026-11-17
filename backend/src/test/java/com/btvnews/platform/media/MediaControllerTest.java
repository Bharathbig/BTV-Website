package com.btvnews.platform.media;

import com.btvnews.platform.shared.exception.GlobalExceptionHandler;
import com.btvnews.platform.shared.exception.ResourceNotFoundException;
import com.btvnews.platform.shared.security.JwtAuthenticationFilter;
import com.btvnews.platform.shared.security.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = MediaController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {SecurityConfig.class, JwtAuthenticationFilter.class}
        )
)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class MediaControllerTest {


    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private MediaStorageService mediaStorageService;

    @MockBean
    private ArticleImageRepository articleImageRepository;

    @Test
    @DisplayName("POST /api/v1/media/upload - uploads image and returns metadata")
    void shouldUploadImageSuccessfully() throws Exception {
        UUID imageId = UUID.randomUUID();
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test-cover.jpg",
                "image/jpeg",
                new byte[]{1, 2, 3, 4}
        );

        when(mediaStorageService.storeImage(any())).thenReturn(
                new ImageUploadResponseDto(imageId, "/api/v1/public/images/" + imageId, "test-cover.jpg", 4L)
        );

        mockMvc.perform(multipart("/api/v1/media/upload").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imageId").value(imageId.toString()))
                .andExpect(jsonPath("$.imageUrl").value("/api/v1/public/images/" + imageId))
                .andExpect(jsonPath("$.fileName").value("test-cover.jpg"))
                .andExpect(jsonPath("$.size").value(4));
    }

    @Test
    @DisplayName("GET /api/v1/public/images/{id} - returns binary image data with cache header")
    void shouldRetrieveImageBytes() throws Exception {
        UUID imageId = UUID.randomUUID();
        byte[] imageBytes = new byte[]{10, 20, 30, 40};

        ArticleImage image = new ArticleImage();
        image.setFileName("news.png");
        image.setContentType("image/png");
        image.setFileSizeBytes((long) imageBytes.length);
        image.setImageData(imageBytes);
        image.setUploadedBy(1L);
        image.setCreatedAt(Instant.now());

        when(articleImageRepository.findById(imageId)).thenReturn(Optional.of(image));

        mockMvc.perform(get("/api/v1/public/images/{id}", imageId))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_TYPE, "image/png"))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "public, max-age=31536000, immutable"))
                .andExpect(content().bytes(imageBytes));
    }

    @Test
    @DisplayName("GET /api/v1/public/images/{id} - returns 404 ProblemDetail if not found")
    void shouldReturn404WhenImageNotFound() throws Exception {
        UUID imageId = UUID.randomUUID();
        when(articleImageRepository.findById(imageId)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/public/images/{id}", imageId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Image not found: " + imageId));
    }
}
