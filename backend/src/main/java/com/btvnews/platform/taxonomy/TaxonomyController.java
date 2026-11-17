package com.btvnews.platform.taxonomy;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/taxonomies")
public class TaxonomyController {

    private final TaxonomyService taxonomyService;

    public TaxonomyController(TaxonomyService taxonomyService) {
        this.taxonomyService = taxonomyService;
    }

    @GetMapping("/localities")
    public List<LocalityDto> getLocalities() {
        return taxonomyService.getAllLocalities();
    }

    @GetMapping("/categories")
    public List<CategoryDto> getCategories() {
        return taxonomyService.getAllCategories();
    }
}
