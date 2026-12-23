module edk.web.pure.canonical_url;

import std.text.{lowercase, split_once, starts_with, trim};
import edk.web.types.Url;

flow strip_fragment(path_and_query: string) -> string ![] {
    return match split_once(path_and_query, "#") {
        Some((prefix, _)) => prefix,
        None => path_and_query,
    };
}

public flow canonical(url_value: Url) -> Url ![] {
    let path = trim(strip_fragment(url_value.path_and_query));
    return {
        scheme = lowercase(trim(url_value.scheme)),
        host = lowercase(trim(url_value.host)),
        port = url_value.port,
        path_and_query = if starts_with(path, "/") { path } else { "/" + path },
    };
}

public flow same_origin(left: Url, right: Url) -> bool ![] {
    return left.port == right.port
        && lowercase(trim(left.scheme)) == lowercase(trim(right.scheme))
        && same_domain(left, right);
}

public flow same_domain(left: Url, right: Url) -> bool ![] {
    return lowercase(trim(left.host)) == lowercase(trim(right.host));
}
