module edk.web.trust;

import std.security.declassify.{SanitizationStrategy, SecurityError, sanitize};
import std.security.trust.{Sanitized, Untrusted};
import std.text.{contains, lowercase};
import edk.web.types.{FilteredHtml, SanitizedHtml, Url};

public flow needs_sanitization(html: string) -> bool ![] {
    let normalized = lowercase(html);
    return contains(normalized, "<")
        || contains(normalized, "javascript:")
        || contains(normalized, "data:")
        || contains(normalized, "vbscript:")
        || contains(normalized, "onerror=")
        || contains(normalized, "onload=")
        || contains(normalized, "onclick=")
        || contains(normalized, "onmouseover=")
        || contains(normalized, "srcdoc=")
        || contains(normalized, "style=");
}

// A string filter has no authority to issue sanitization evidence.
public flow filter_html(source_url: Url, html: string) -> FilteredHtml ![] {
    let text = if needs_sanitization(html) { "" } else { html };
    return FilteredHtml {
        html = Untrusted { value = text },
        source_url = source_url,
    };
}

public flow sanitize_html(
    source_url: Url,
    html: Untrusted<string>,
    strategy: SanitizationStrategy<string, string>,
) -> SanitizedHtml ![Error<SecurityError>] {
    return SanitizedHtml {
        html = sanitize(html, strategy),
        source_url = source_url,
    };
}

public flow sanitized_text(html: SanitizedHtml) -> Sanitized<string> ![] {
    return html.html;
}
