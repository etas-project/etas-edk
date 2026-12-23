module edk.web.effects;

import std.security.trust.Untrusted;
import edk.web.types.{CrawlPolicy, CrawlResult, SearchQuery, SearchResult, Url, WebPage};

public effect EdkWeb extends Network {
    action search(query: SearchQuery) -> Array<Untrusted<SearchResult>>;
    action fetch(url: Url) -> Untrusted<WebPage>;
    action crawl(start: Url, policy: CrawlPolicy) -> CrawlResult;
}
