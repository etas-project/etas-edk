module edk.http.headers;

import std.text.{lowercase, trim};
import edk.http.errors.{HttpError, http_error};
import edk.http.types.{Header, HeaderValue, Headers, UserHeaderName, header_value_evidence as make_header_value, user_header_name_evidence};

public import edk.http.headers.build.{
    append, can_user_set_header, count, empty_headers, find, find_response,
    header_name, header_value as header_value_evidence, is_managed_header_name, set, single,
};
public import edk.http.headers.validate.{is_valid_header_name, is_valid_header_value};

public flow user_header_name(name: string) -> Result<UserHeaderName, HttpError> ![] {
    if !is_valid_header_name(name) {
        return Err(http_error("invalid_header_name", "invalid HTTP header name"));
    }
    if is_managed_header_name(name) {
        return Err(http_error("managed_header", "managed HTTP header cannot be user-set"));
    }
    return Ok(user_header_name_evidence(lowercase(trim(name))));
}

public flow header_value(value: string) -> Result<HeaderValue, HttpError> ![] {
    if !is_valid_header_value(value) {
        return Err(http_error("invalid_header_value", "invalid HTTP header value"));
    }
    return Ok(make_header_value(trim(value)));
}

public flow header(name: UserHeaderName, value: HeaderValue) -> Header ![] {
    return { name = name, value = value };
}

public flow parse_header(name: string, value: string) -> Result<Header, HttpError> ![] {
    let parsed_name = user_header_name(name);
    let parsed_value = header_value(value);
    match parsed_name {
        Err(error) => {
            return Err(error);
        }
        Ok(safe_name) => {
            match parsed_value {
                Err(error) => {
                    return Err(error);
                }
                Ok(safe_value) => {
                    return Ok(header(safe_name, safe_value));
                }
            }
        }
    }
}

public flow single_checked(name: string, value: string) -> Result<Headers, HttpError> ![] {
    let parsed = parse_header(name, value);
    match parsed {
        Err(error) => {
            return Err(error);
        }
        Ok(item) => {
            return Ok(append(empty_headers(), item));
        }
    }
}
