module edk.vector.related;

import std.memory.Store;
import edk.vector.retrieve.related_to;

alias RelatedSchema = { Documents: Store<string, string> };
let RelatedRegion = std.memory.region<RelatedSchema>(stable_id= "edk-vector-test", store= "documents");

@test
flow zero_bound_keeps_related_query_local() -> unit {
    // Dispatching an unregistered query would fail on the in-memory backend.
    let encoded = std.memory.query<string, string>("edk.related", 1, "topic");
    let selection = related_to(RelatedRegion.Documents, encoded);
    std.test.assert_true(selection.take(0).collect().length == 0);
}
