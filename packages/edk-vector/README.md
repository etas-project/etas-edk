# edk-vector

Initial source modules:

- `edk.vector.effects`
- `edk.vector.types`
- `edk.vector.errors`
- `edk.vector.store`
- `edk.vector.embed`
- `edk.vector.retrieve`
- `edk.vector.pure.similarity`
- `edk.vector.pure.chunking`
- `edk.vector.pure.filter_match`
- `edk.vector.mocks.store`
- `edk.vector.tools.retrieve`

`embed`, `search`, `upsert`, and `retrieve` expose package-owned actions:
`EdkEmbedding::embed`, `EdkVector::search`, and `EdkVector::write`. No default
embedding provider, vector store, or HTTP-backed handler is published yet.

`edk.vector.retrieve.related_to(store, query)` accepts a standard memory
`Store<K, V>` and an encoded `MemoryQuery<V>`. It validates the query and
returns a lazy `MemorySelection<V>`. Calling `take(n).collect()` requests
at most `n` values from the selected backend, which must support the query
language.

The package depends only on `std`. Optional provider integrations can
handle these actions with their own transport. The bounded mock helper
`fixture_embedding` propagates `Error<BudgetExceeded>` when a requested
dimension exceeds the loop budget of 65,536 iterations.

`edk.vector.package_smoke` covers deterministic similarity with dot product,
L1 distance, and squared L2 distance, chunking policy validation, line chunking,
line-only policy chunk aggregation with zero overlap, rejection of overlap
policies for that line-only helper, filter matching, rejection of value-only or
unsafe filters, store/model/record and query shape validation, conservative
store/model/record/metadata token validation, top-k bounds, model-dimension
compatibility, query construction, and mock result/write receipt constructors
without invoking embedding or vector store handlers.

The separate test target checks that `related_to(...).take(0).collect()`
returns an empty array without dispatching the query. From the package
directory, run it with the isolated in-memory backend.

```sh
etas test --backend abc --volatile --policy tests/memory.json .
```
