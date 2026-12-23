module edk.eval.pure.diff;

import edk.eval.types.DiffReport;
import std.text.{join, replace};

flow escape_newlines(value: string) -> string ![] {
    return replace(replace(value, "\n", "\\n"), "\r", "\\r");
}

public flow diff_text(expected: string, actual: string) -> DiffReport ![] {
    if expected == actual {
        return {
            equal = true,
            expected = expected,
            actual = actual,
            message = "",
        };
    }
    return {
        equal = false,
        expected = expected,
        actual = actual,
        message = join(["text differs: expected=", escape_newlines(expected), " actual=", escape_newlines(actual)], ""),
    };
}
