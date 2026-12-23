module edk.algorithm.matching;

import edk.algorithm.pure.array_helpers.contains_i32;
import edk.algorithm.types.{MatchEdge, MatchPair, MatchResult};

alias I32Lookup = {
    found: bool,
    value: i32,
};

alias AugmentResult = {
    pairs: Array<MatchPair>,
    matched: bool,
};

public flow greedy_maximum_matching(edges: Array<MatchEdge>) -> MatchResult ![] {
    let sorted_edges = sort_edges(edges);
    let lefts = collect_sorted_lefts(sorted_edges);
    var pairs: Array<MatchPair> = [];

    @limits([Iterations(65536)])
    for left in lefts {
        let existing = right_for_left(pairs, left);
        if !existing.found {
            let result = try_match_left(left, sorted_edges, pairs, []);
            pairs = result.pairs;
        }
    }

    let ordered = canonicalize_pairs(lefts, pairs);
    return { pairs = ordered, count = count_pairs(ordered) };
}

flow sort_edges(edges: Array<MatchEdge>) -> Array<MatchEdge> ![] {
    var sorted: Array<MatchEdge> = [];
    @limits([Iterations(65536)])
    for edge in edges {
        if !contains_edge(sorted, edge.left, edge.right) {
            sorted = insert_edge_sorted(sorted, edge);
        }
    }
    return sorted;
}

flow collect_sorted_lefts(edges: Array<MatchEdge>) -> Array<i32> ![] {
    var lefts: Array<i32> = [];
    @limits([Iterations(65536)])
    for edge in edges {
        if !contains_i32(lefts, edge.left) {
            lefts = insert_i32_sorted(lefts, edge.left);
        }
    }
    return lefts;
}

flow insert_i32_sorted(values: Array<i32>, value: i32) -> Array<i32> ![] {
    var out: Array<i32> = [];
    var inserted = false;
    @limits([Iterations(65536)])
    for current in values {
        if !inserted && value < current {
            out = out.push(value);
            inserted = true;
        }
        out = out.push(current);
    }
    if !inserted {
        out = out.push(value);
    }
    return out;
}

flow insert_edge_sorted(edges: Array<MatchEdge>, edge: MatchEdge) -> Array<MatchEdge> ![] {
    var out: Array<MatchEdge> = [];
    var inserted = false;
    @limits([Iterations(65536)])
    for current in edges {
        if !inserted && edge_less(edge, current) {
            out = out.push(edge);
            inserted = true;
        }
        out = out.push(current);
    }
    if !inserted {
        out = out.push(edge);
    }
    return out;
}

flow edge_less(left: MatchEdge, right: MatchEdge) -> bool ![] {
    if left.left < right.left {
        return true;
    }
    if left.left == right.left && left.right < right.right {
        return true;
    }
    return false;
}

flow contains_edge(edges: Array<MatchEdge>, left: i32, right: i32) -> bool ![] {
    @limits([Iterations(65536)])
    for edge in edges {
        if edge.left == left && edge.right == right {
            return true;
        }
    }
    return false;
}

flow try_match_left(
    left: i32,
    sorted_edges: Array<MatchEdge>,
    pairs: Array<MatchPair>,
    seen_rights: Array<i32>,
) -> AugmentResult ![] {
    @limits([Iterations(65536)])
    for edge in sorted_edges {
        if edge.left == left && !contains_i32(seen_rights, edge.right) {
            let next_seen = seen_rights.push(edge.right);
            let current = left_for_right(pairs, edge.right);
            if !current.found {
                return {
                    pairs = set_pair(pairs, left, edge.right),
                    matched = true,
                };
            }

            let rematched = try_match_left(current.value, sorted_edges, pairs, next_seen);
            if rematched.matched {
                return {
                    pairs = set_pair(rematched.pairs, left, edge.right),
                    matched = true,
                };
            }
        }
    }

    return { pairs = pairs, matched = false };
}

flow left_for_right(pairs: Array<MatchPair>, right: i32) -> I32Lookup ![] {
    @limits([Iterations(65536)])
    for pair in pairs {
        if pair.right == right {
            return { found = true, value = pair.left };
        }
    }
    return { found = false, value = 0 };
}

flow right_for_left(pairs: Array<MatchPair>, left: i32) -> I32Lookup ![] {
    @limits([Iterations(65536)])
    for pair in pairs {
        if pair.left == left {
            return { found = true, value = pair.right };
        }
    }
    return { found = false, value = 0 };
}

flow set_pair(pairs: Array<MatchPair>, left: i32, right: i32) -> Array<MatchPair> ![] {
    var out: Array<MatchPair> = [];
    var replaced = false;
    @limits([Iterations(65536)])
    for pair in pairs {
        if pair.left == left {
            out = out.push({ left = left, right = right });
            replaced = true;
        } else {
            out = out.push(pair);
        }
    }
    if !replaced {
        out = out.push({ left = left, right = right });
    }
    return out;
}

flow canonicalize_pairs(lefts: Array<i32>, pairs: Array<MatchPair>) -> Array<MatchPair> ![] {
    var out: Array<MatchPair> = [];
    @limits([Iterations(65536)])
    for left in lefts {
        let right = right_for_left(pairs, left);
        if right.found {
            out = out.push({ left = left, right = right.value });
        }
    }
    return out;
}

flow count_pairs(pairs: Array<MatchPair>) -> i32 ![] {
    var count = 0;
    @limits([Iterations(65536)])
    for pair in pairs {
        count = count + 1;
    }
    return count;
}
