module edk.db.sql;

import std.text.{contains, trim};
import edk.db.effects.EdkDb;
import edk.db.errors.DbError;
import edk.db.types.{DatasourceRef, DbValue, ExecResult, QueryResult, Row, SqlCommand, SqlParam, SqlQuery};

public flow datasource(name: string, driver: string, endpoint: string) -> DatasourceRef ![] {
    return DatasourceRef {
        name = trim(name),
        driver = trim(driver),
        endpoint = trim(endpoint),
    };
}

public flow db_string(value: string) -> DbValue ![] {
    return { kind = "string", text = value, integer = 0, truth = false };
}

public flow db_i64(value: i64) -> DbValue ![] {
    return { kind = "i64", text = "", integer = value, truth = false };
}

public flow db_bool(value: bool) -> DbValue ![] {
    return { kind = "bool", text = "", integer = 0, truth = value };
}

public flow db_null() -> DbValue ![] {
    return { kind = "null", text = "", integer = 0, truth = false };
}

public flow param(name: string, value: DbValue) -> SqlParam ![] {
    return { name = trim(name), value = value };
}

public flow is_valid_param_name(name: string) -> bool ![] {
    let normalized = trim(name);
    return normalized != ""
        && !contains(normalized, " ")
        && !contains(normalized, "\t")
        && !contains(normalized, "\n")
        && !contains(normalized, "\r")
        && !contains(normalized, ":")
        && !contains(normalized, "@")
        && !contains(normalized, "?")
        && !contains(normalized, ";")
        && !contains(normalized, ",")
        && !contains(normalized, ".")
        && !contains(normalized, "/")
        && !contains(normalized, "\\")
        && !contains(normalized, "'")
        && !contains(normalized, "\"")
        && !contains(normalized, "(")
        && !contains(normalized, ")");
}

flow valid_params(text: string, params: Array<SqlParam>) -> bool ![] {
    // A bounded for loop can complete after a prefix. Reject oversized inputs
    // before validating so no parameter can escape the check.
    if params.len() > 1024 { return false; }
    @limits([Iterations(1024)])
    for parameter in params {
        let name = trim(parameter.name);
        if !is_valid_param_name(name) { return false; }
        if !contains(text, ":" + name) && !contains(text, "@" + name) { return false; }
    }
    return true;
}

public flow is_valid_query_params(query: SqlQuery) -> bool ![] {
    return valid_params(query.text, query.params);
}

public flow is_valid_command_params(command: SqlCommand) -> bool ![] {
    return valid_params(command.text, command.params);
}

public flow empty_params() -> Array<SqlParam> ![] {
    let params: Array<SqlParam> = [];
    return params;
}

public flow sql_query(text: string) -> SqlQuery ![] {
    return { text = trim(text), params = empty_params() };
}

public flow sql_query_with_params(text: string, params: Array<SqlParam>) -> SqlQuery ![] {
    return { text = trim(text), params = params };
}

public flow sql_command(text: string) -> SqlCommand ![] {
    return { text = trim(text), params = empty_params() };
}

public flow sql_command_with_params(text: string, params: Array<SqlParam>) -> SqlCommand ![] {
    return { text = trim(text), params = params };
}

public flow empty_row() -> Row ![] {
    let cells: Array<SqlParam> = [];
    return { cells = cells };
}

public flow row_with_cell(row: Row, cell: SqlParam) -> Row ![] {
    return { cells = row.cells.push(cell) };
}

public flow query(datasource: DatasourceRef, query: SqlQuery) -> QueryResult ![EdkDb::query, Error<DbError>] {
    return perform EdkDb::query(datasource, query);
}

public flow exec(datasource: DatasourceRef, command: SqlCommand) -> ExecResult ![EdkDb::exec, Error<DbError>] {
    return perform EdkDb::exec(datasource, command);
}
