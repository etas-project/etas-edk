# edk-orchestration

Import `edk.orchestration.group.round_robin` to run agent callbacks in
array order. Each turn passes the new state to the next participant.
The caller supplies the initial state, a maximum turn count and a pure
stop predicate. The predicate runs before the first turn and after each
completed turn. An empty participant array raises `GroupError::EmptyParticipants`.

`RoundRobinResult<S>` contains the final `state`, the number of completed
`turns` and a `GroupStop` reason. A satisfied predicate wins even on the
last allowed turn. Callback effects propagate to the caller.

The package depends only on std. Its smoke entry exercises two callbacks
without contacting a model provider.
