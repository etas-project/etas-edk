module edk.http.url;

import edk.http.errors.{HttpError, http_error};
import edk.http.types.{Host, PathAndQuery, Port, PublicHttpUrl, Url, public_http_url_evidence};

public import edk.http.url.normalize.{normalize_host, normalize_path, normalize_scheme};
public import edk.http.url.parse.{parse_public_url, parse_url};
public import edk.http.url.scope.{default_port, is_private_or_reserved_host, request_host_scope, request_scope};
public import edk.http.url.validate.{is_supported_scheme, is_valid_host, is_valid_path_and_query, is_valid_port};

public flow default_port_for_scheme(scheme: string) -> Port ![] {
    if normalize_scheme(scheme) == "http" {
        return 80;
    }
    return 443;
}

flow raw_url_with_port(scheme: string, host: Host, port: Port, path_and_query: PathAndQuery) -> Url ![] {
    return {
        scheme = normalize_scheme(scheme),
        host = normalize_host(host),
        port = port,
        path_and_query = normalize_path(path_and_query),
    };
}

public flow public_url_value(url: PublicHttpUrl) -> Url ![] {
    return {
        scheme = url.scheme,
        host = url.host,
        port = url.port,
        path_and_query = url.path_and_query,
    };
}

public flow url_with_port(scheme: string, host: Host, port: Port, path_and_query: PathAndQuery) -> Result<PublicHttpUrl, HttpError> ![] {
    let value = raw_url_with_port(scheme, host, port, path_and_query);
    if !is_supported_scheme(value.scheme) {
        return Err(http_error("invalid_url", "unsupported scheme"));
    }
    if !is_valid_host(value.host) {
        return Err(http_error("invalid_url", "invalid host"));
    }
    if is_private_or_reserved_host(value.host) {
        return Err(http_error("private_or_reserved_host", "URL host is not public"));
    }
    if !is_valid_port(value.port) {
        return Err(http_error("invalid_url", "invalid port"));
    }
    if !is_valid_path_and_query(value.path_and_query) {
        return Err(http_error("invalid_url", "invalid path"));
    }
    return Ok(public_http_url_evidence(value));
}

public flow url(scheme: string, host: Host, path_and_query: PathAndQuery) -> Result<PublicHttpUrl, HttpError> ![] {
    return url_with_port(scheme, host, default_port_for_scheme(scheme), path_and_query);
}

public flow https(host: Host, path_and_query: PathAndQuery) -> Result<PublicHttpUrl, HttpError> ![] {
    return url("https", host, path_and_query);
}

public flow http(host: Host, path_and_query: PathAndQuery) -> Result<PublicHttpUrl, HttpError> ![] {
    return url("http", host, path_and_query);
}
