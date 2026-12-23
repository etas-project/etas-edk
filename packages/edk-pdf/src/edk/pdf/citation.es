module edk.pdf.citation;

import edk.pdf.effects.EdkPdf;
import edk.pdf.errors.PdfError;
import edk.pdf.types.{CitationRef, PdfDocument, PdfTextSpan};
import edk.workspace.effects.EdkWorkspace;
import edk.workspace.types.WorkspaceRootPath;
import std.text.{contains, from_i32, join, starts_with, trim};

public flow citation_key(prefix: string, index: i32) -> string ![] {
    return join([prefix, from_i32(index)], "-");
}

public flow citation_from_span(key: string, span: PdfTextSpan) -> CitationRef ![] {
    return {
        key = key,
        page = span.page,
        text = span.text,
    };
}

public flow citation_map(document: PdfDocument) -> Array<CitationRef> ![] {
    var citations: Array<CitationRef> = [];
    var index = 0;
    @limits([Iterations(65536)])
    for page in document.pages {
        @limits([Iterations(65536)])
        for span in page.text_spans {
            citations = citations.push(citation_from_span(citation_key("span", index), span));
            index = index + 1;
        }
    }
    return citations;
}

public flow count_citations(citations: Array<CitationRef>) -> i32 ![] {
    var count = 0;
    @limits([Iterations(65536)])
    for citation in citations {
        count = count + 1;
    }
    return count;
}

public flow is_valid_citation(citation: CitationRef) -> bool ![] {
    return is_safe_citation_key(citation.key)
        && citation.page > 0
        && trim(citation.text) != "";
}

public flow is_safe_citation_key(key: string) -> bool ![] {
    let value = trim(key);
    return value != ""
        && !contains(value, " ")
        && !contains(value, "/")
        && !contains(value, "\\")
        && !contains(value, ":")
        && !contains(value, "@")
        && !contains(value, ";")
        && !contains(value, "?")
        && !contains(value, "#")
        && !contains(value, "\t")
        && !contains(value, "\n")
        && !contains(value, "\r");
}

flow citation_key_seen(keys: Array<string>, key: string) -> bool ![] {
    @limits([Iterations(65536)])
    for seen in keys {
        if seen == key {
            return true;
        }
    }
    return false;
}

public flow citation_keys_unique(citations: Array<CitationRef>) -> bool ![] {
    var keys: Array<string> = [];
    @limits([Iterations(65536)])
    for citation in citations {
        if citation_key_seen(keys, citation.key) {
            return false;
        }
        keys = keys.push(citation.key);
    }
    return true;
}

public flow citation_page_in_document(document: PdfDocument, citation: CitationRef) -> bool ![] {
    @limits([Iterations(65536)])
    for page in document.pages {
        if page.number == citation.page {
            return true;
        }
    }
    return false;
}

public flow citations_valid_for_document(document: PdfDocument, citations: Array<CitationRef>) -> bool ![] {
    if !citation_keys_unique(citations) {
        return false;
    }
    @limits([Iterations(65536)])
    for citation in citations {
        if !is_valid_citation(citation) || !citation_page_in_document(document, citation) {
            return false;
        }
    }
    return true;
}

public flow citation_keys_prefixed(citations: Array<CitationRef>, prefix: string) -> bool ![] {
    let expected = trim(prefix);
    if !is_safe_citation_key(expected) {
        return false;
    }
    @limits([Iterations(65536)])
    for citation in citations {
        if !starts_with(citation.key, expected) {
            return false;
        }
    }
    return true;
}

public flow citations(path: WorkspaceRootPath) -> Array<CitationRef> ![EdkPdf::read, EdkWorkspace::read, Error<PdfError>] {
    return citation_map(perform EdkPdf::read(path));
}
