module edk.orchestration.package_smoke;

import edk.orchestration.group.{GroupStop, round_robin};

public flow main(args: Array<string>) -> i32 {
    let pairs = 128;
    let output = round_robin(
        [(s: usize) => s + 1, (s: usize) => s + 2],
        0, pairs * 2 + 1, (s: usize) => s >= pairs * 3,
    )?.unwrap();
    if output.state != pairs * 3 || output.turns != pairs * 2 { return 1; }
    if !match output.reason { GroupStop::PredicateSatisfied => true, _ => false } { return 2; }
    return 0;
}
