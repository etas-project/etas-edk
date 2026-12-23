module edk.docs.html;

import std.security.trust.{Sanitized, Untrusted};
import std.security.declassify.{SanitizationStrategy, SecurityError, sanitize};
import edk.docs.markdown.empty_ast;
import edk.docs.types.{DocumentAst, HtmlDocument, SanitizationReport};

public flow html_document(html: string) -> HtmlDocument ![] {
    return html_with_ast(html, empty_ast());
}

public flow html_with_ast(html: string, ast: DocumentAst) -> HtmlDocument ![] {
    return HtmlDocument {
        html = Untrusted<string> { value = html },
        ast = ast,
    };
}

// Plain-text filtering cannot mint evidence for an HTML processing strategy.
public flow sanitize_with(doc: HtmlDocument, strategy: SanitizationStrategy<string, string>)
    -> Sanitized<string> ![Error<SecurityError>] {
    return sanitize(doc.html, strategy);
}

public flow sanitization_report(changed: bool, removed_nodes: i32, message: string) -> SanitizationReport ![] {
    return SanitizationReport {
        changed = changed,
        removed_nodes = removed_nodes,
        message = message,
    };
}
