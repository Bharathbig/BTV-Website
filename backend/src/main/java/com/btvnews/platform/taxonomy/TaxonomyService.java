package com.btvnews.platform.taxonomy;

import com.btvnews.platform.shared.config.RedisCacheConfig;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaxonomyService {

    private final LocalityRepository localityRepository;
    private final CategoryRepository categoryRepository;

    public TaxonomyService(LocalityRepository localityRepository,
                           CategoryRepository categoryRepository) {
        this.localityRepository = localityRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    @Cacheable(value = RedisCacheConfig.TAXONOMY_CACHE, key = "'localities'")
    public List<LocalityDto> getAllLocalities() {
        return localityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(loc -> new LocalityDto(
                        loc.getId(),
                        loc.getName(),
                        loc.getNameTe(),
                        loc.getDistrict(),
                        loc.getState(),
                        loc.getSlug()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    @Cacheable(value = RedisCacheConfig.TAXONOMY_CACHE, key = "'categories'")
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(cat -> new CategoryDto(
                        cat.getId(),
                        cat.getName(),
                        cat.getNameTe(),
                        cat.getSlug(),
                        cat.getDisplayOrder()
                ))
                .toList();
    }
}
