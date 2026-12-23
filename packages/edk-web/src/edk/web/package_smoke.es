module edk.web.package_smoke;

import edk.web.crawl.{crawl_policy, empty_crawl_result, is_valid_crawl_policy};
import edk.web.fetch.{default_fetch_options, fetch_options, is_valid_fetch_options, page_from_http};
import edk.web.mocks.search_index.{count_results, count_untrusted_pages, count_untrusted_results, crawl_result, filter_results, untrusted_page};
import edk.web.pure.canonical_url.{canonical, same_domain, same_origin};
import edk.web.pure.html_extract.{extract_text, looks_like_html};
import edk.web.pure.robots.decide;
import edk.web.search.{is_valid_search_query, search_query, search_result, with_language};
import edk.web.trust.{filter_html, needs_sanitization};
import edk.web.types.{CrawlPolicy, HttpResponse, Url};

flow fixture_url(host: string, path: string) -> Url ![] {
    return { scheme = "https", host = host, port = 443, path_and_query = path };
}

flow main(args: Array<string>) -> i32 ![] {
    let url = fixture_url("example.com", "/");
    let child = fixture_url("example.com", "/docs");
    let private_page = fixture_url("example.com", "/private/page");
    let private_public = fixture_url("example.com", "/private/public/index.html");
    let external = fixture_url("other.example", "/");
    let insecure_same_domain: Url = { scheme = "http", host = "example.com", port = 80, path_and_query = "/" };
    let canonical_child = canonical(child);
    let fragment_child: Url = { scheme = "https", host = "example.com", port = 443, path_and_query = "/docs?lang=en#section" };
    let canonical_fragment_child = canonical(fragment_child);
    let fragment_without_section = fixture_url("example.com", "/docs?lang=en");
    let different_port: Url = { scheme = "https", host = "EXAMPLE.COM", port = 8443, path_and_query = "/" };
    let query = search_query("etas", "example", 1);
    let language_query = with_language(query, "en-US");
    let empty_query = search_query("  ", "example", 5);
    let empty_provider_query = search_query("etas", "", 5);
    let provider_colon_query = search_query("etas", "ex:ample", 5);
    let provider_at_query = search_query("etas", "ex@ample", 5);
    let newline_query = search_query("etas\nruntime", "example", 5);
    let over_limit_query = search_query("etas", "example", 101);
    let bad_language_query = with_language(query, "en\nUS");
    let colon_language_query = with_language(query, "en:US");
    let tab_language_query = with_language(query, "en\tUS");
    let policy = crawl_policy(4, true);
    let zero_policy = crawl_policy(0, true);
    let large_policy = crawl_policy(1001, true);
    let no_robots_policy = CrawlPolicy { max_pages = 4, same_domain = true, obey_robots = false, max_bytes = 1048576 };
    let empty = empty_crawl_result(url);
    let filtered_text = filter_html(url, "plain text");
    let unsafe = filter_html(url, "<script>alert(1)</script>");
    let extracted = extract_text(" Etas ", " <html>Body</html> ");
    let robots_allow = decide(child, "User-agent: *\nAllow: /docs\nDisallow: /");
    let robots_deny = decide(child, "User-agent: *\nDisallow: /docs");
    let robots_prefix_deny = decide(private_page, "User-agent: *\nAllow: /\nDisallow: /private");
    let robots_specific_allow = decide(private_public, "User-agent: *\nDisallow: /private\nAllow: /private/public");
    let robots_case_comment = decide(private_page, "user-agent: *\ndisallow: /private # private docs");
    let robots_empty_disallow = decide(private_page, "User-agent: *\nDisallow:");
    let robots_empty_allow_deny = decide(private_page, "User-agent: *\nAllow:\nDisallow: /private");
    let options = default_fetch_options();
    let custom_options = fetch_options(1000, 4096, "text/plain");
    let bad_timeout_options = fetch_options(0, 4096, "text/html");
    let bad_bytes_options = fetch_options(1000, 0, "text/html");
    let bad_accept_options = fetch_options(1000, 4096, "text/html\nx-bad: yes");
    let response: HttpResponse = {
        status = 200,
        headers = { entries = [] },
        body = { media_type = "text/html", text = "<html>ok</html>", raw = "<html>ok</html>".utf8 },
    };
    let page = page_from_http(url, response);
    if page.value.body != response.body.text { return 1; }
    if page.value.status != response.status { return 1; }
    let mock_page = untrusted_page(url, 200, "text/html", "Mock", "<html>mock</html>");
    let mock_crawl = crawl_result(url, [mock_page], false, "fixture");
    let raw_results = [
        search_result("Etas guide", url, "language runtime", 1),
        search_result("Etas reference", child, "compiler", 2),
        search_result("Other", external, "unrelated", 3),
    ];
    let filtered = filter_results(query, raw_results);
    let empty_filtered = filter_results(empty_query, raw_results);
    let empty_provider_filtered = filter_results(empty_provider_query, raw_results);
    let over_limit_filtered = filter_results(over_limit_query, raw_results);

    if query.limit != 1 { return 1; }
    if !is_valid_search_query(query) { return 1; }
    if !is_valid_search_query(language_query) { return 1; }
    if is_valid_search_query(empty_query) { return 1; }
    if is_valid_search_query(empty_provider_query) { return 1; }
    if is_valid_search_query(provider_colon_query) { return 1; }
    if is_valid_search_query(provider_at_query) { return 1; }
    if is_valid_search_query(newline_query) { return 1; }
    if is_valid_search_query(over_limit_query) { return 1; }
    if is_valid_search_query(bad_language_query) { return 1; }
    if is_valid_search_query(colon_language_query) { return 1; }
    if is_valid_search_query(tab_language_query) { return 1; }
    if policy.max_pages != 4 { return 1; }
    if !is_valid_crawl_policy(policy) { return 1; }
    if is_valid_crawl_policy(zero_policy) { return 1; }
    if is_valid_crawl_policy(large_policy) { return 1; }
    if is_valid_crawl_policy(no_robots_policy) { return 1; }
    if empty.start.host != "example.com" { return 1; }
    if filtered_text.source_url.host != "example.com" { return 1; }
    if filtered_text.html.value != "plain text" { return 1; }
    if !needs_sanitization("<a href=\"javascript:bad\">x</a>") { return 1; }
    if !needs_sanitization("JAVASCRIPT:alert(1)") { return 1; }
    if !needs_sanitization("VBSCRIPT:msgbox(1)") { return 1; }
    if !needs_sanitization("data:text/html,<script>") { return 1; }
    if !needs_sanitization("ONERROR=bad") { return 1; }
    if !needs_sanitization("ONLOAD=bad") { return 1; }
    if !needs_sanitization("onclick=bad") { return 1; }
    if !needs_sanitization("srcdoc=bad") { return 1; }
    if !needs_sanitization("style=background:url(javascript:bad)") { return 1; }
    if unsafe.source_url.host != "example.com" { return 1; }
    if unsafe.html.value != "" { return 1; }
    if extracted.title != "Etas" { return 1; }
    if !looks_like_html("TEXT/HTML", "plain") { return 1; }
    if !looks_like_html("text/plain", "<!DOCTYPE html><html>") { return 1; }
    if canonical_child.path_and_query != "/docs" { return 1; }
    if canonical_fragment_child.host != "example.com" { return 1; }
    if canonical_fragment_child.path_and_query != "/docs?lang=en" { return 1; }
    if !same_origin(url, child) { return 1; }
    if !same_origin(fragment_child, fragment_without_section) { return 1; }
    if same_origin(url, insecure_same_domain) { return 1; }
    if same_origin(url, different_port) { return 1; }
    if !same_domain(url, different_port) { return 1; }
    if !same_domain(url, child) { return 1; }
    if !same_domain(url, insecure_same_domain) { return 1; }
    if same_domain(url, external) { return 1; }
    if !robots_allow.allowed { return 1; }
    if robots_deny.allowed { return 1; }
    if robots_prefix_deny.allowed { return 1; }
    if !robots_specific_allow.allowed { return 1; }
    if robots_case_comment.allowed { return 1; }
    if !robots_empty_disallow.allowed { return 1; }
    if robots_empty_allow_deny.allowed { return 1; }
    if options.max_bytes != 1048576 { return 1; }
    if !is_valid_fetch_options(options) { return 1; }
    if !is_valid_fetch_options(custom_options) { return 1; }
    if is_valid_fetch_options(bad_timeout_options) { return 1; }
    if is_valid_fetch_options(bad_bytes_options) { return 1; }
    if is_valid_fetch_options(bad_accept_options) { return 1; }
    if count_untrusted_pages([page]) != 1 { return 1; }
    if count_untrusted_pages([mock_page]) != 1 { return 1; }
    if count_untrusted_pages(mock_crawl.pages) != 1 { return 1; }
    if mock_crawl.limit_reached { return 1; }
    if count_results(raw_results) != 3 { return 1; }
    if count_untrusted_results(filtered) != 1 { return 1; }
    if count_untrusted_results(empty_filtered) != 0 { return 1; }
    if count_untrusted_results(empty_provider_filtered) != 0 { return 1; }
    if count_untrusted_results(over_limit_filtered) != 0 { return 1; }
    return 0;
}
