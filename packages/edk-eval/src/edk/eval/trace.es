module edk.eval.trace;

import edk.eval.assertions.{fail, pass};
import edk.eval.errors.EvalError;
import edk.eval.types.{AssertionResult, GoldenTrace, TraceExpectation};
import std.text.{contains, join, split_once, trim};

public flow trace_expectation(action_name: string, order: i32) -> TraceExpectation ![] {
    return {
        action_name = trim(action_name),
        order = order,
    };
}

public flow is_valid_trace_expectation(expectation: TraceExpectation) -> bool ![] {
    return is_safe_action_name(expectation.action_name)
        && expectation.order > 0;
}

flow is_safe_name_part(normalized: string) -> bool ![] {
    return normalized != ""
        && !contains(normalized, " ")
        && !contains(normalized, "/")
        && !contains(normalized, "\\")
        && !contains(normalized, ":")
        && !contains(normalized, ";")
        && !contains(normalized, "@")
        && !contains(normalized, "?")
        && !contains(normalized, "#")
        && !contains(normalized, "\t")
        && !contains(normalized, "\n")
        && !contains(normalized, "\r");
}

// Accept unqualified event names and a single qualified action selector.
public flow is_safe_action_name(value: string) -> bool ![] {
    let normalized = trim(value);
    return match split_once(normalized, "::") {
        Some((owner, action)) => is_safe_name_part(owner) && is_safe_name_part(action),
        None => is_safe_name_part(normalized),
    };
}

public flow empty_trace() -> GoldenTrace ![] {
    let expectations: Array<TraceExpectation> = [];
    return { expectations = expectations };
}

public flow trace(expectations: Array<TraceExpectation>) -> GoldenTrace ![] {
    return { expectations = expectations };
}

public flow count_expectations(trace: GoldenTrace) -> i32 ![] {
    var count = 0;
    @limits([Iterations(65536)])
    for item in trace.expectations {
        count = count + 1;
    }
    return count;
}

public flow contains_expectation(trace: GoldenTrace, expected: TraceExpectation) -> bool ![] {
    @limits([Iterations(65536)])
    for item in trace.expectations {
        if item.action_name == expected.action_name && item.order == expected.order {
            return true;
        }
    }
    return false;
}

public flow count_matching_expectations(trace: GoldenTrace, expected: TraceExpectation) -> i32 ![] {
    var count = 0;
    @limits([Iterations(65536)])
    for item in trace.expectations {
        if item.action_name == expected.action_name && item.order == expected.order {
            count = count + 1;
        }
    }
    return count;
}

public flow trace_orders_in_sequence(trace: GoldenTrace) -> bool ![] {
    var previous = 0;
    @limits([Iterations(65536)])
    for item in trace.expectations {
        if item.order <= previous {
            return false;
        }
        previous = item.order;
    }
    return true;
}

public flow is_valid_trace(trace: GoldenTrace) -> bool ![] {
    @limits([Iterations(65536)])
    for item in trace.expectations {
        if !is_valid_trace_expectation(item) {
            return false;
        }
    }
    return trace_orders_in_sequence(trace);
}

flow trace_pair_matches(left: TraceExpectation, right: TraceExpectation) -> bool ![] {
    return left.action_name == right.action_name && left.order == right.order;
}

public flow match_trace(expected: GoldenTrace, actual: GoldenTrace) -> AssertionResult ![Error<EvalError>] {
    if !is_valid_trace(expected) || !is_valid_trace(actual) {
        return fail("trace expectation is invalid");
    }
    let expected_count = count_expectations(expected);
    let actual_count = count_expectations(actual);
    if expected_count == actual_count {
        var expected_index = 0;
        @limits([Iterations(65536)])
        for expected_item in expected.expectations {
            var actual_index = 0;
            @limits([Iterations(65536)])
            for actual_item in actual.expectations {
                if actual_index == expected_index && !trace_pair_matches(expected_item, actual_item) {
                    return fail(join(["trace order mismatch: expected=", expected_item.action_name], ""));
                }
                actual_index = actual_index + 1;
            }
            expected_index = expected_index + 1;
        }
        @limits([Iterations(65536)])
        for item in expected.expectations {
            if count_matching_expectations(expected, item) != count_matching_expectations(actual, item) {
                return fail(join(["trace expectation mismatch: action=", item.action_name], ""));
            }
        }
        return pass();
    }
    return fail("trace expectation count mismatch");
}
