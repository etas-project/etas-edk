module edk.algorithm.testsupport.generators;

import edk.algorithm.types.{Dependency, DirectedGraph, Edge, WeightedEdge, WeightedGraph};

public flow range_i32(start: i32, count: i32) -> Array<i32> ![Error<BudgetExceeded>] {
    var values: Array<i32> = [];
    var i = 0;
    @limits([Iterations(65536)])
    while i < count {
        values = values.push(start + i);
        i = i + 1;
    }
    return values;
}

public flow linear_graph(nodes: i32) -> DirectedGraph ![Error<BudgetExceeded>] {
    var edges: Array<Edge> = [];
    var node = 0;
    @limits([Iterations(65536)])
    while node + 1 < nodes {
        edges = edges.push({ from = node, to = node + 1 });
        node = node + 1;
    }
    return {
        nodes = nodes,
        edges = edges,
    };
}

public flow chain_weighted_graph(nodes: i32, weight: i32) -> WeightedGraph ![Error<BudgetExceeded>] {
    var edges: Array<WeightedEdge> = [];
    var node = 0;
    @limits([Iterations(65536)])
    while node + 1 < nodes {
        edges = edges.push({
            from = node,
            to = node + 1,
            weight = weight,
        });
        node = node + 1;
    }
    return {
        nodes = nodes,
        edges = edges,
    };
}

public flow dependency_chain(count: i32) -> Array<Dependency> ![Error<BudgetExceeded>] {
    var dependencies: Array<Dependency> = [];
    var node = 0;
    @limits([Iterations(65536)])
    while node + 1 < count {
        dependencies = dependencies.push({
            prerequisite = node,
            dependent = node + 1,
        });
        node = node + 1;
    }
    return dependencies;
}
