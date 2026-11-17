package com.btvnews.platform.taxonomy;

import com.btvnews.platform.shared.exception.GlobalExceptionHandler;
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
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = TaxonomyController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {SecurityConfig.class, JwtAuthenticationFilter.class}
        )
)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class TaxonomyControllerTest {


    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TaxonomyService taxonomyService;

    @Test
    @DisplayName("GET /api/v1/public/taxonomies/localities - returns bilingual localities list")
    void shouldReturnLocalities() throws Exception {
        List<LocalityDto> localities = List.of(
                new LocalityDto(1L, "Visakhapatnam", "విశాఖపట్నం", "Visakhapatnam", "Andhra Pradesh", "visakhapatnam"),
                new LocalityDto(2L, "Vijayawada", "విజయవాడ", "NTR", "Andhra Pradesh", "vijayawada")
        );

        when(taxonomyService.getAllLocalities()).thenReturn(localities);

        mockMvc.perform(get("/api/v1/public/taxonomies/localities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Visakhapatnam"))
                .andExpect(jsonPath("$[0].nameTe").value("విశాఖపట్నం"))
                .andExpect(jsonPath("$[1].name").value("Vijayawada"))
                .andExpect(jsonPath("$[1].nameTe").value("విజయవాడ"));
    }

    @Test
    @DisplayName("GET /api/v1/public/taxonomies/categories - returns bilingual categories list")
    void shouldReturnCategories() throws Exception {
        List<CategoryDto> categories = List.of(
                new CategoryDto(1L, "Politics", "రాజకీయాలు", "politics", 1),
                new CategoryDto(2L, "Crime", "నేరాలు", "crime", 2)
        );

        when(taxonomyService.getAllCategories()).thenReturn(categories);

        mockMvc.perform(get("/api/v1/public/taxonomies/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Politics"))
                .andExpect(jsonPath("$[0].nameTe").value("రాజకీయాలు"))
                .andExpect(jsonPath("$[1].name").value("Crime"))
                .andExpect(jsonPath("$[1].nameTe").value("నేరాలు"));
    }
}
