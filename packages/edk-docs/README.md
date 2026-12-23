# edk-docs

Source modules

- `edk.docs.effects`
- `edk.docs.types`
- `edk.docs.errors`
- `edk.docs.markdown`
- `edk.docs.html`
- `edk.docs.docx`
- `edk.docs.convert`
- `edk.docs.pure.markdown_parse`
- `edk.docs.pure.html_sanitize`
- `edk.docs.pure.doc_model`
- `edk.docs.mocks.docs`
- `edk.docs.tools.convert`

`convert.convert`, `markdown_to_html`, and `html_to_text` expose the
package-owned `EdkDocs::convert` action boundary. No default document conversion
handler is published in this slice.

The pure/mock surface covers document format constructors, conversion options,
in-memory document input/output records, normalized format validation with
expected media-type matching, unsafe format/media token rejection, PDF-derived
text format construction, tab/parameter marker rejection in format tokens,
Markdown line classification with empty-line skipping, heading levels 1 through
6, over-deep heading rejection, no-space heading-marker rejection, document block
and AST validation including embedded newline rejection inside block text,
heading-level counting, deterministic mock documents, and conservative
case-insensitive HTML risk handling with deterministic finding counts for markup,
entity-encoded markup, script/iframe/object/embed tags, URI schemes such as
`javascript:`, `data:`, and `vbscript:`, inline event handlers, `srcdoc`,
`style`, and CSS expression markers. Pure
`extract_markdown_summary` and `sanitize_html` tool delegation is covered by
source fixtures rather than by the executable package smoke entry, because
tools are model-callable boundaries and are not ordinary runtime call targets.
`HtmlDocument.html` carries an `Untrusted<string>`. Use `html_document` or
`html_with_ast` to wrap text from callers and document converters. Plain-text
filtering preserves this trust level. To obtain `Sanitized<string>`, call
`edk.docs.html.sanitize_with` with an explicit `SanitizationStrategy` supplied by
a trusted binding. Failures propagate as `Error<SecurityError>`.
The pure filter preserves plain text and returns an empty document when it
detects markup or unsafe markers. `convert_document` requests `EdkDocs::convert`.

Run `etas pkg update .`, `etas check --all .` and `etas run .` from this
directory to verify the source package and its pure smoke flow.

The package operates on document values. File access requires separate
workspace actions. PDF extraction requires a handler for `edk-pdf`.
