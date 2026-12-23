module tests.edk.negative.edk_browser_raw_selector_forbidden.main;

import edk.browser.page.click;
import edk.browser.effects.EdkBrowser;
import edk.browser.errors.BrowserError;
import edk.browser.page.https;
import edk.browser.session.{browser_profile, create_session};

flow main(args: Array<string>) -> i32 ![EdkBrowser::create, EdkBrowser::click, Error<BrowserError>] {
    let target = match https("example.com", "/") {
        Ok(url) => url,
        Err(error) => perform Error::raise<BrowserError>(error),
    };
    let session = create_session(browser_profile("default"), target);
    let page = click(session, "#save");
    return 0;
}
