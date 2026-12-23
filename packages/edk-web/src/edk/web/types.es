module edk.web.types;

import std.security.trust.{Sanitized, Untrusted};

// These transparent values can be passed from a client without coupling
// web search, crawling or test fixtures to that client's transport.
public alias Url = {
    scheme: string,
    host: string,
    port: i32,
    path_and_query: string,
};

public alias HttpResponse = {
    status: i32,
    headers: { entries: Array<{ name: string, value: string }> },
    body: { media_type: string, raw: bytes, text: string },
};

public alias SearchQuery = {
    text: string,
    provider: string,
    limit: i32,
    language: string,
};

public alias WebSnippet = {
    text: string,
    source: string,
};

public alias SearchResult = {
    title: string,
    url: Url,
    snippet: WebSnippet,
    rank: i32,
};

public alias WebPage = {
    url: Url,
    status: i32,
    media_type: string,
    title: string,
    body: string,
    links: Array<Url>,
};

public alias CrawlPolicy = {
    max_pages: i32,
    same_domain: bool,
    obey_robots: bool,
    max_bytes: i32,
};

public alias CrawlResult = {
    start: Url,
    pages: Array<Untrusted<WebPage>>,
    limit_reached: bool,
    message: string,
};

public alias RobotsDecision = {
    allowed: bool,
    reason: string,
};

public alias FilteredHtml = {
    html: Untrusted<string>,
    source_url: Url,
};

public alias SanitizedHtml = {
    html: Sanitized<string>,
    source_url: Url,
};

public alias WebFetchOptions = {
    timeout_millis: i32,
    max_bytes: i32,
    accept: string,
};

public alias HtmlExtractResult = {
    title: string,
    text: string,
    links: Array<Url>,
};
