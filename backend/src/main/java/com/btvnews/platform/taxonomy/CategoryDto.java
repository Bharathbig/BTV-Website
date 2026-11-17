package com.btvnews.platform.taxonomy;

import java.io.Serializable;

public record CategoryDto(
        Long id,
        String name,
        String nameTe,
        String slug,
        int displayOrder
) implements Serializable {
}
