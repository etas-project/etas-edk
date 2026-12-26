# EDK packages

Choose packages by the capabilities an application needs. Each package uses
ordinary Etas imports, effects and public standard library APIs. Importing an
action never installs a handler or grants host access.

The workspace targets std 0.17. Thirteen packages depend only on std.
`edk-docs` and `edk-pdf` also use checked paths from `edk-workspace`.
The [verification report](../tests/package-status.md) separates
building a package from consuming its exported metadata in another project.

| Package | Purpose |
| --- | --- |
| [edk-algorithm](edk-algorithm/) | Graph algorithms, matching, search, sorting and scheduling |
| [edk-browser](edk-browser/) | Browser sessions, page actions, selectors and snapshots |
| [edk-db](edk-db/) | SQL classification, query actions and row decoding |
| [edk-docs](edk-docs/) | Markdown, HTML, document models and conversion actions |
| [edk-email](edk-email/) | Addresses, drafts, SMTP options and mailbox actions |
| [edk-eval](edk-eval/) | Evaluation fixtures, assertions and ordered trace comparisons |
| [edk-git](edk-git/) | Repository status, diffs, patches and commits |
| [edk-github](edk-github/) | Issues, pull requests, review comments and REST planning |
| [edk-http](edk-http/) | Request construction, HTTP framing and transport |
| [edk-json](edk-json/) | Indexed JSON documents, array reading and numeric comparison |
| [edk-orchestration](edk-orchestration/) | Bounded round-robin scheduling for agent callbacks |
| [edk-pdf](edk-pdf/) | PDF extraction actions, text layout and citation mapping |
| [edk-vector](edk-vector/) | Chunking, embeddings, similarity, vector store actions and lazy related-item selection |
| [edk-web](edk-web/) | Search, crawling, robots rules and untrusted page processing |
| [edk-workspace](edk-workspace/) | Region-scoped paths, globs, snapshots and file actions |

## Migrating callers

- Import `round_robin`, `GroupError`, `GroupStop` and `RoundRobinResult`
  from `edk.orchestration.group`.
- Replace `store.related_to(query)` with
  `edk.vector.retrieve.related_to(store, query)`. Apply a bound to the returned
  selection before calling `collect()`.
- Use `::` for actions, for example `EdkWeb::fetch`. Module imports and
  instance field access still use dots.
- Browser tools receive a live session through `@inject`. Callers passing
  it explicitly use `open_page(url, session)` and
  `click_selector(selector, session)`.
- Use `html_document` or `html_with_ast` in Docs. Web's `filter_html` also
  returns untrusted content. Only a caller-supplied sanitization strategy
  can produce `Sanitized<string>` through `sanitize_with` or `sanitize_html`.
- Workspace file tools take concrete workspace-root paths. Use the generic
  file flows for other path evidence, including reports.
- GitHub review tools take concrete PR and comment input records. Call
  `pull_request_value(pr)` and `review_comment_value(review)` to extract
  these inputs from checked values. The tools revalidate them before
  requesting an action.
