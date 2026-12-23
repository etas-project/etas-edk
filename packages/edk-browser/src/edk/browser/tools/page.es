module edk.browser.tools.page;

import edk.browser.effects.EdkBrowser;
import edk.browser.errors.BrowserError;
import edk.browser.page.{click, is_valid_url, navigate, read};
import edk.browser.selector.is_valid_selector;
import edk.browser.types.{BrowserSessionRef, PageSnapshot, Selector, Url};

public tool open_page(url: Url, @inject session: BrowserSessionRef) -> PageSnapshot
    ![EdkBrowser::navigate, Inject<BrowserSessionRef>, Error<BrowserError>] {
    if !is_valid_url(url) {
        return perform Error<BrowserError>::raise(BrowserError {
            kind = "invalid_url",
            message = "browser URL is invalid",
        });
    }
    return navigate(session, url);
}

public tool click_selector(selector: Selector, @inject session: BrowserSessionRef) -> PageSnapshot
    ![EdkBrowser::click, Inject<BrowserSessionRef>, Error<BrowserError>] {
    if !is_valid_selector(selector) {
        return perform Error<BrowserError>::raise(BrowserError {
            kind = "invalid_selector",
            message = "browser selector is invalid",
        });
    }
    return click(session, selector);
}

public tool read_page(@inject session: BrowserSessionRef) -> PageSnapshot
    ![EdkBrowser::read, Inject<BrowserSessionRef>, Error<BrowserError>] {
    return read(session);
}
