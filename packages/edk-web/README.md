# edk-web

Initial source modules:

- `edk.web.effects`
- `edk.web.types`
- `edk.web.errors`
- `edk.web.search`
- `edk.web.fetch`
- `edk.web.crawl`
- `edk.web.trust`
- `edk.web.pure.html_extract`
- `edk.web.pure.robots`
- `edk.web.pure.canonical_url`
- `edk.web.mocks.search_index`
- `edk.web.tools.search`
- `edk.web.tools.fetch`

`search`, `fetch`, and `crawl` perform package-owned `EdkWeb` actions and
return untrusted wrapper types where external content crosses into Etas. No
default network, provider, search, or crawl handler is published in this slice.

The current action family form is `EdkWeb::fetch` and `EdkWeb::crawl`. Domain
authority is runtime URL payload data until package metadata can publish
payload-aware policies or a typed static selector. The gap is tracked in
`std-requirements/substrate-gaps.md`.

This package depends only on `std`. The transparent records
`edk.web.types.Url` and `edk.web.types.HttpResponse` describe data that
can be supplied by a separate client. `fetch.page_from_http` consumes an
already decoded response and returns an untrusted page. The URL contains
the effective port, which participates in same-origin checks.

`edk.web.package_smoke` now covers deterministic URL canonicalization that
normalizes scheme/host/path, preserves query strings, and removes fragments,
same-origin/domain checks including cross-scheme same-domain cases,
HTML/media-type detection, robots allow/deny decisions including prefix rules,
case-insensitive directives, comments, empty rule handling, and more-specific
allow/deny precedence, crawl constructors and limit/robots validation, fetch
option validation, conservative case-insensitive HTML risk handling for active
content markers, response-to-page conversion, and explicit case-insensitive
mock search filtering with provider/text/language query validation and limit
enforcement.
Provider and language tokens are intentionally conservative and reject path,
authority, and control separators. The mock module also exposes deterministic
untrusted page and crawl-result constructors for fetch and crawl fixtures.

## HTML trust boundary

`trust.filter_html(url, text)` returns a `FilteredHtml` with an
`Untrusted<string>` payload. It preserves plain text and clears input containing
markup or active-content markers. A string check cannot issue trust evidence.

`trust.sanitize_html(url, input, strategy)` takes an `Untrusted<string>` and
an explicit `std.security.declassify.SanitizationStrategy<string, string>`.
It delegates to `std.security.declassify.sanitize` and propagates
`Error<SecurityError>` on failure. The resulting `SanitizedHtml` carries
the evidence for that specific strategy and retains the source URL.

The package smoke and `tests/fixtures/positive/edk_web_pure_surface` use
the pure filter. They require no privileged strategy binding.
