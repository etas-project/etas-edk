module edk.workspace.glob;

import std.text.{contains, ends_with, join, split, split_once, starts_with, strip_suffix, trim};
import edk.workspace.path.{is_scope_escape, normalize, path_scope, path_value};
import edk.workspace.types.{Glob, PathScope, WorkspaceRootPath};

public flow glob(pattern: string) -> Glob ![] {
    let scope = path_scope(pattern);
    return Glob { pattern = scope.pattern };
}

public flow is_glob_escape(glob: Glob) -> bool ![] {
    return is_scope_escape(path_scope(glob.pattern));
}

public flow matches_exact_or_all(glob: Glob, path: WorkspaceRootPath) -> bool ![] {
    if is_glob_escape(glob) {
        return false;
    }
    let pattern = trim(glob.pattern);
    let normalized = normalize(path);
    let value = match normalized {
        Ok(clean) => path_value(clean),
        Err(_) => {
            return false;
        },
    };
    if pattern == "**" || pattern == value {
        return true;
    }
    if pattern == "*" {
        return value != "" && !contains(value, "/");
    }
    if !contains(pattern, "*") {
        return false;
    }
    return match strip_suffix(pattern, "/**") {
        Some(prefix) => !contains(prefix, "*") &&
            (value == prefix || starts_with(value, join([prefix, ""], "/"))),
        None => path_segments_match(pattern, value),
    };
}

flow segment_matches(pattern: string, value: string) -> bool ![] {
    return match split_once(pattern, "*") {
        None => pattern == value,
        Some((prefix, suffix)) => !contains(suffix, "*")
            && value != ""
            && value.length >= prefix.length + suffix.length
            && starts_with(value, prefix)
            && ends_with(value, suffix),
    };
}

flow path_segments_match(pattern: string, value: string) -> bool ![] {
    let patterns = split(pattern, "/");
    let segments = split(value, "/");
    if patterns.length != segments.length {
        return false;
    }
    var index: usize = 0;
    for part in patterns {
        match segments.get(index) {
            Some(segment) => {
                if !segment_matches(part, segment) {
                    return false;
                }
            },
            None => { return false; },
        };
        index = index + 1;
    }
    return true;
}

public flow scope_matches(scope: PathScope, path: WorkspaceRootPath) -> bool ![] {
    if is_scope_escape(scope) {
        return false;
    }
    let pattern = trim(scope.pattern);
    let normalized = normalize(path);
    let value = match normalized {
        Ok(clean) => path_value(clean),
        Err(_) => {
            return false;
        },
    };
    return pattern == "**" || pattern == ""
        || value == pattern || starts_with(value, join([pattern, ""], "/"));
}
