module edk.vector.retrieve;

import std.memory.{Store, StorageKey, StorageData, StorageError, MemoryQuery, MemorySelection};

import edk.vector.effects.{EdkEmbedding, EdkVector};
import edk.vector.embed.embed;
import edk.vector.errors.{EmbeddingError, VectorError};
import edk.vector.store.{search, vector_query};
import edk.vector.types.{EmbeddingModelRef, VectorSearchResult, VectorStoreRef};

public flow retrieve(store: VectorStoreRef, text: string, model: EmbeddingModelRef, top_k: i32) -> VectorSearchResult
    ![EdkEmbedding::embed, EdkVector::search, Error<EmbeddingError>, Error<VectorError>]
{
    let query_embedding = embed(model, text);
    return search(store, vector_query(query_embedding, text, top_k));
}

// Keep the encoded query lazy. The selected backend determines retrieval semantics.
public flow related_to<K ~ StorageKey, V ~ StorageData>(store: Store<K, V>, query: MemoryQuery<V>) -> MemorySelection<V> ![Error<StorageError>] {
    return store.select(query);
}
