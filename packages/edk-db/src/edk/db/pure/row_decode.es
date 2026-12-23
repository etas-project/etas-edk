module edk.db.pure.row_decode;

import edk.db.sql.db_null;
import edk.db.types.{CellLookup, DbValue, Row, SqlParam};

public flow cell(name: string, value: DbValue) -> SqlParam ![] {
    return { name = name, value = value };
}

public flow missing_cell(name: string) -> SqlParam ![] {
    return cell(name, db_null());
}

public flow lookup_cell(row: Row, name: string) -> CellLookup ![] {
    @limits([Iterations(65536)])
    for item in row.cells {
        if item.name == name {
            return {
                found = true,
                cell = item,
            };
        }
    }
    return {
        found = false,
        cell = missing_cell(name),
    };
}

public flow get_cell(row: Row, name: string) -> SqlParam ![Error<IndexError>] {
    @limits([Iterations(65536)])
    for item in row.cells {
        if item.name == name {
            return item;
        }
    }
    let length = row.cells.len();
    return perform Error<IndexError>::raise(IndexError { index = length, length = length });
}

public flow has_cell(row: Row, name: string) -> bool ![] {
    return lookup_cell(row, name).found;
}
