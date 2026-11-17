package com.btvnews.platform.editorial.internal.service;

import org.owasp.html.AttributePolicy;
import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.springframework.stereotype.Service;

@Service
public class HtmlSanitizerService {

    private final PolicyFactory policy;

    public HtmlSanitizerService() {
        AttributePolicy imgSrcPolicy = (elementName, attributeName, value) -> {
            if (value == null) return null;
            String trimmed = value.trim();
            if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
                return trimmed;
            }
            if (trimmed.startsWith("/api/v1/public/images/")) {
                return trimmed;
            }
            return null;
        };

        AttributePolicy linkHrefPolicy = (elementName, attributeName, value) -> {
            if (value == null) return null;
            String trimmed = value.trim();
            if (trimmed.startsWith("http://") || trimmed.startsWith("https://") ||
                    trimmed.startsWith("mailto:") || trimmed.startsWith("/")) {
                return trimmed;
            }
            return null;
        };

        this.policy = new HtmlPolicyBuilder()
                .allowElements(
                        "p", "h2", "h3", "h4", "ul", "ol", "li",
                        "strong", "em", "u", "blockquote", "a",
                        "img", "figure", "figcaption", "br", "span"
                )
                .allowStandardUrlProtocols()
                .allowAttributes("href").onElements("a")
                .allowAttributes("target", "rel").onElements("a")
                .allowAttributes("src").matching(imgSrcPolicy).onElements("img")
                .allowAttributes("alt", "title", "width", "height").onElements("img")
                .allowAttributes("class").onElements("p", "h2", "h3", "h4", "ul", "ol", "li",
                        "strong", "em", "u", "blockquote", "a", "img", "figure", "figcaption", "span")
                .toFactory();
    }

    public String sanitize(String rawHtml) {
        if (rawHtml == null || rawHtml.isBlank()) {
            return "";
        }
        return policy.sanitize(rawHtml);
    }
}
