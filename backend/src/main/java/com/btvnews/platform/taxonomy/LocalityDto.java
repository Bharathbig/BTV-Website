package com.btvnews.platform.taxonomy;

import java.io.Serializable;

public record LocalityDto(
        Long id,
        String name,
        String nameTe,
        String district,
        String state,
        String slug
) implements Serializable {
}
