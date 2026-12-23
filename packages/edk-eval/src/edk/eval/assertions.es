module edk.eval.assertions;

import edk.eval.types.AssertionResult;
import std.text.{join, replace};

public flow pass() -> AssertionResult ![] {
    return {
        ok = true,
        message = "",
    };
}

public flow fail(message: string) -> AssertionResult ![] {
    return {
        ok = false,
        message = message,
    };
}

public flow assert_true(value: bool, message: string) -> AssertionResult ![] {
    if value {
        return pass();
    }
    return fail(message);
}

flow escape_message_text(value: string) -> string ![] {
    return replace(replace(value, "\n", "\\n"), "\r", "\\r");
}

public flow assert_equal(expected: string, actual: string) -> AssertionResult ![] {
    if expected == actual {
        return pass();
    }
    return fail(join(["golden output mismatch: expected=", escape_message_text(expected), " actual=", escape_message_text(actual)], ""));
}
