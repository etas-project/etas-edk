# edk-browser

Initial source modules:

- `edk.browser.effects`
- `edk.browser.types`
- `edk.browser.errors`
- `edk.browser.page`
- `edk.browser.session`
- `edk.browser.selector`
- `edk.browser.screenshot`
- `edk.browser.pure.selector_parse`
- `edk.browser.pure.dom_snapshot`

`session.create_session`, `session.attach_session`, `page.navigate`,
`page.click`, and `page.read` perform package-owned `EdkBrowser` actions.
`BrowserSessionRef` carries a `std.browser.protocol.BrowserSession`. The
standard library owns the private connection identity. A handler supplies a
live session through the public browser protocol. The package provides no
default WebDriver or CDP handler.
`Url` is also a checked evidence value: `UrlSpec` is the raw shape, while
`url(...)` and `https(...)` validate scheme, host, and path before returning
`Result<Url, BrowserError>`.
`page.navigate` and `page.read` consume values through the `BrowserSession`
spec, and `page.click` consumes both `BrowserSession` and `ParsedSelector`
evidence.

## Model tools

`open_page(url, @inject session)`, `click_selector(selector, @inject session)`
and `read_page(@inject session)` use a concrete `BrowserSessionRef` supplied
by an enclosing handler. The model cannot provide the session. Source calls
may pass it explicitly as the last argument. The tools validate `Url` or
`Selector` before dispatching to the generic page flows.

`edk.browser.mocks.mock_session` is also no longer a string-backed fake
constructor for the production browser handle. It validates test input and
performs `EdkBrowserMock::session`, which materializes a separate
`MockBrowserSessionRef`. That mock handle implements only `MockBrowserSession`;
it does not implement the production `BrowserSession` spec and cannot be used
to call `page.navigate`, `page.click`, `page.read`, or production tool wrappers.

Domain/origin payload-aware policies are pending package-defined action
metadata; the current source keeps the session/url/selector as action
arguments. `EdkBrowser::navigate`, `EdkBrowser::click`, and `EdkBrowser::read`
use the package action family directly in public rows; session, URL, and
selector values stay in the runtime action payload and trace-spec checks.

The package smoke installs handlers for session creation and mock request
validation. The [ABC check](../../tests/compile_packages.py) grants a single
offline replay profile named `default`. The test opens and closes a
protocol session without starting a browser or contacting a website.

`edk.browser.package_smoke` now covers checked URL construction through
`Result<Url, BrowserError>`, checked selector construction through
`Result<Selector, SelectorError>`, selector predicates, text selector prefix
normalization, empty selector rejection, CR/LF selector rejection, URL path
normalization, conservative URL host/scheme/path validation including rejection
of raw spaces, tabs, fragments, backslashes, and embedded absolute URLs in
paths, profile validation, normalized-origin validation, navigation/click
options, DOM summary helpers, empty text-containment rejection, screenshot
request/reference shape validation, and deterministic mock snapshots. Selector
parsing no longer returns a `SelectorParseResult` containing an invalid fallback
selector; failure stays in `Err`. Host and origin validation currently accepts
scheme plus conservative DNS-style host labels only; full origin scope metadata
with explicit port handling remains part of the package-defined action scope
metadata gap above. The fixture
`tests/fixtures/positive/edk_browser_pure_surface` mirrors that intended
surface for downstream package-style consumption.
