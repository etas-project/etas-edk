module edk.browser.session;

import std.text.{contains, ends_with, lowercase, split, split_once, starts_with, trim};
import edk.browser.effects.EdkBrowser;
import edk.browser.errors.BrowserError;
import edk.browser.page.is_valid_url;
import edk.browser.types.{BrowserProfileRef, BrowserSessionRef, NavigationOptions, Url};

public flow browser_profile(name: string) -> BrowserProfileRef ![] {
    return BrowserProfileRef { name = trim(name) };
}

flow browser_error(kind: string, message: string) -> BrowserError ![] {
    return BrowserError {
        kind = kind,
        message = message,
    };
}

flow check_session_target(profile: BrowserProfileRef, origin: Url) -> unit ![Error<BrowserError>] {
    if !is_valid_browser_profile(profile) {
        return perform Error<BrowserError>::raise(browser_error("invalid_profile", "browser profile is invalid"));
    }
    if !is_valid_url(origin) {
        return perform Error<BrowserError>::raise(browser_error("invalid_origin", "browser origin is invalid"));
    }
    return;
}

public flow create_session(profile: BrowserProfileRef, origin: Url) -> BrowserSessionRef ![EdkBrowser::create, Error<BrowserError>] {
    check_session_target(profile, origin);
    return perform EdkBrowser::create(profile, origin);
}

public flow attach_session(profile: BrowserProfileRef, origin: Url) -> BrowserSessionRef ![EdkBrowser::attach, Error<BrowserError>] {
    check_session_target(profile, origin);
    return perform EdkBrowser::attach(profile, origin);
}

public flow default_navigation_options() -> NavigationOptions ![] {
    return NavigationOptions {
        timeout_millis = 30000,
        wait_until = "load",
    };
}

public flow navigation_options(timeout_millis: i32, wait_until: string) -> NavigationOptions ![] {
    return NavigationOptions {
        timeout_millis = timeout_millis,
        wait_until = trim(wait_until),
    };
}

flow is_safe_origin_label(label: string) -> bool ![] {
    return label != ""
        && !starts_with(label, "-")
        && !ends_with(label, "-")
        && !contains(label, "_");
}

flow is_safe_origin_host(host: string) -> bool ![] {
    if host == "" || starts_with(host, ".") || ends_with(host, ".") {
        return false;
    }
    if contains(host, " ")
        || contains(host, "/")
        || contains(host, "\\")
        || contains(host, ":")
        || contains(host, "?")
        || contains(host, "#")
        || contains(host, "@")
        || contains(host, "..")
        || contains(host, "\t")
        || contains(host, "\n")
        || contains(host, "\r")
    {
        return false;
    }
    @limits([Iterations(128)])
    for label in split(host, ".") {
        if !is_safe_origin_label(label) {
            return false;
        }
    }
    return true;
}

public flow is_valid_origin(origin: string) -> bool ![] {
    let normalized = lowercase(trim(origin));
    return match split_once(normalized, "://") {
        Some((scheme, host)) => (scheme == "http" || scheme == "https") && is_safe_origin_host(host),
        None => false,
    };
}

public flow is_valid_browser_profile(profile: BrowserProfileRef) -> bool ![] {
    return profile.name != ""
        && !contains(profile.name, "/")
        && !contains(profile.name, "\\")
        && !contains(profile.name, ":")
        && !contains(profile.name, "?")
        && !contains(profile.name, "#")
        && !contains(profile.name, "\t")
        && !contains(profile.name, "\n")
        && !contains(profile.name, "\r");
}

public flow is_valid_navigation_options(options: NavigationOptions) -> bool ![] {
    return options.timeout_millis > 0
        && (options.wait_until == "load"
            || options.wait_until == "domcontentloaded"
            || options.wait_until == "networkidle");
}
