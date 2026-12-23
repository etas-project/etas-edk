module edk.algorithm.ranking;

import edk.algorithm.pure.array_helpers.count_i32;
import edk.algorithm.types.RankedI32;

public flow rank_i32_desc(values: Array<i32>) -> Array<RankedI32> ![Error<IndexError>, Error<BudgetExceeded>] {
    var ranked: Array<RankedI32> = [];
    var used: Array<bool> = [];
    @limits([Iterations(65536)])
    for value in values {
        used = used.push(false);
    }

    let total = count_i32(values);
    var rank = 1;
    @limits([Iterations(65536)])
    while rank <= total {
        var best_index = -1;
        var i = 0;
        @limits([Iterations(65536)])
        while i < total {
            if !used[i] && (best_index == -1 || values[i] > values[best_index]) {
                best_index = i;
            }
            i = i + 1;
        }

        used[best_index] = true;
        ranked = ranked.push({
            item = values[best_index],
            score = values[best_index],
            rank = rank,
        });
        rank = rank + 1;
    }

    return ranked;
}
