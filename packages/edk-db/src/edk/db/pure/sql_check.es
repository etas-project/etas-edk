module edk.db.pure.sql_check;

import std.text.{contains, lowercase, replace, starts_with, trim};
import edk.db.types.{SqlClassification, SqlCommand, SqlQuery};

flow normalize_sql_whitespace(sql: string) -> string ![] {
    let lowered = lowercase(trim(sql));
    return replace(replace(replace(lowered, "\r", " "), "\n", " "), "\t", " ");
}

flow keyword_followed_by(value: string, keyword: string, suffix: string) -> bool ![] {
    let token = keyword + suffix;
    return starts_with(value, token)
        || contains(value, " " + token)
        || contains(value, ";" + token)
        || contains(value, "(" + token)
        || contains(value, "," + token);
}

flow has_keyword(value: string, keyword: string) -> bool ![] {
    return value == keyword
        || starts_with(value, keyword + " ")
        || starts_with(value, keyword + ";")
        || keyword_followed_by(value, keyword, "(")
        || keyword_followed_by(value, keyword, "/")
        || keyword_followed_by(value, keyword, "-")
        || contains(value, " " + keyword + " ")
        || contains(value, "/" + keyword)
        || contains(value, "-" + keyword)
        || contains(value, " " + keyword + ";")
        || contains(value, ";" + keyword)
        || contains(value, "; " + keyword);
}

flow has_any_keyword(value: string, keywords: Array<string>) -> bool ![] {
    for keyword in keywords {
        if has_keyword(value, keyword) { return true; }
    }
    return false;
}

flow classify_text(sql: string) -> SqlClassification ![] {
    let value = normalize_sql_whitespace(sql);

    if has_any_keyword(value, ["begin", "commit", "rollback", "savepoint", "release"]) {
        return {
            kind = "transaction",
            readonly = false,
            mutation = false,
            transaction = true,
            known = true,
        };
    }

    if has_any_keyword(value, [
        "insert", "update", "delete", "create", "drop", "alter", "truncate", "merge",
        "replace", "grant", "revoke", "call", "execute", "exec", "copy", "load",
        "vacuum", "analyze", "pragma", "set", "use", "lock", "unlock", "refresh",
        "attach", "detach",
    ]) {
        return {
            kind = "mutation",
            readonly = false,
            mutation = true,
            transaction = false,
            known = true,
        };
    }

    if has_any_keyword(value, ["select", "with", "show", "describe", "explain"]) {
        return {
            kind = "readonly",
            readonly = true,
            mutation = false,
            transaction = false,
            known = true,
        };
    }

    return {
        kind = "unknown",
        readonly = false,
        mutation = false,
        transaction = false,
        known = false,
    };
}

public flow classify_query(query: SqlQuery) -> SqlClassification ![] {
    return classify_text(query.text);
}

public flow classify_command(command: SqlCommand) -> SqlClassification ![] {
    return classify_text(command.text);
}

public flow is_readonly(query: SqlQuery) -> bool ![] {
    return classify_query(query).readonly;
}
