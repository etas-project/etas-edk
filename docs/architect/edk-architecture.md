# EDK Architecture

## 1. Purpose

EDK is the official application development ecosystem for Etas. The
standard library supports general-purpose programs and basic agents on its
own. Applications select the EDK packages they need through ordinary manifests
and imports. EDK adds no language features or host privileges.

The accepted low-level standard substrate includes source APIs such as
`std.net.tcp`, `std.stream`, `std.tls`, `std.fs`, `std.http.codec`,
`std.codec.text`, `std.secret`, `std.crypto`, and `std.browser.protocol`.
These APIs are not high-level integrations. They are the public runtime
substrate that EDK package handlers and implementations may build on.
`std.http.codec` operates on std-owned `HttpWire*` types, and secret-backed
crypto records `Secret::use<K>` instead of revealing secret bytes to pure code.

## 2. Repository Boundary

This repository owns:

- public EDK package APIs;
- package manifests and package metadata contracts;
- Etas source implementations;
- package handler values used explicitly by EDK public APIs;
- mock profiles for tests;
- trace-spec templates and examples;
- golden effect summaries and golden traces;
- substrate-gap records.

This repository must not own:

- compiler internals;
- frontend special cases;
- runtime-private host escape hatches;
- hardcoded standard-library effect/action expansion;
- package manager implementation;
- language SPEC files.

If a package cannot be implemented over public `std` substrate primitives, the
required low-level primitive must be recorded under `std-requirements/` instead
of hidden behind a package-private host binding.

Static action references select a member with `::`. Runtime values such as
a host, browser session or path remain in the payload. Examples include
`Net::tcp_connect`, `Fs::read<R>`, `Browser::attach`, `EdkHttp::request`
and `EdkWorkspace::write<R, P>`.

The EDK action is the public package authority boundary. If a public EDK API
provides default behavior, its source body must explicitly apply a package
handler with `with`; the lower-level `std` substrate actions are checked in that
handler implementation. If an EDK action escapes, it is intentionally delegated to
the caller or application handler. No package metadata fallback should silently
dispatch it.

## 2.1 Nominal Evidence And Spec Evidence

EDK uses nominal evidence values, spec evidence constraints, and checked
constructors together. These mechanisms have separate responsibilities:

```text
nominal type = evidence value that cannot be mixed with its raw representation
spec        = type-level capability or region fact about that evidence value
constructor  = only trusted entry point that validates and normalizes raw input
trace/effect = runtime authority, traceability, and observable action boundary
```

Transparent `alias` declarations are reserved for harmless abbreviations such as
primitive-shaped compatibility names. High-impact resources must use nominal
types whose values are produced by checked constructors, and public EDK APIs
must express the required capability as a spec constraint where the SPEC calls
for one. EDK source is written to the SPEC and architecture target; if the
current frontend cannot check that source yet, the gap is recorded under
`tests/blocked/` instead of weakening the EDK API shape.

The workspace package distinguishes `WorkspaceRootPath` from `ReportPath`.
Its generic file flows use both a region and a path type. For example, a
report write requires `WritablePath<ReportsRoot>`. The report constructor
checks the normalized path against the reports scope. A generic bound alone
cannot validate a runtime string. The model-facing tools use concrete
workspace-root paths so the input schema is representable.

The same rule applies to other EDK packages:

- HTTP URL values are parsed into nominal URL evidence before reaching the core
  request API; public-network and user-header capabilities are spec facts.
- Email addresses and SMTP endpoints are checked constructors, not trimmed
  strings.
- Browser sessions are runtime-produced opaque handles; mock constructors stay
  under `mocks/`.
- GitHub token refs, repo refs, branch refs, PR refs, and REST paths are nominal
  evidence values with package-owned constructors.

Public EDK APIs must not accept a bare `string` for high-impact resources.
Convenience APIs may accept raw strings only at the boundary, and must
immediately parse or validate them into nominal evidence types before calling
action-backed APIs. Mock-only constructors belong under `mocks/` and must not be
re-exported as production package APIs.

Implementation blockers in the current frontend or package manager do not
change the EDK design. EDK must keep the target source shape, avoid fake
overloads and runtime fallbacks, and record any check/run failure as a compiler
or package-manager blocker with a minimal reproducer.

## 2.2 HTTP Client Boundary

HTTP is deliberately split across `std` and EDK:

```text
std.net.tcp        = TCP runtime substrate
std.tls            = TLS runtime substrate
std.stream         = byte-stream runtime substrate
std.http.codec     = deterministic HTTP wire codec
edk.http           = user-facing HTTP package API
edk.http.client    = configured generic client API
```

There must be no high-level `std.http.request` client. `std` is the runtime
substrate that lets EDK implement higher-level integrations without compiler
privileges or private host bindings. An EDK HTTP implementation should be
ordinary Etas code shaped like:

```text
std.net.tcp.connect(host, port, options)
std.tls.connect(tcp, host, tls_config)
std.stream.write_all(tls, std.http.codec.encode_request(wire_request))
std.stream.read_until_limit(tls, body_limit, timeout)
std.http.codec.decode_response_head(raw_head)
```

The public action recorded for trace specs and runtime trace is
`EdkHttp::request`.
Method and host are runtime action payload fields, not action type arguments.
The EDK HTTP implementation handler may request lower-level substrate actions
such as
`Net::tcp_connect`, `Tls::handshake`, `Stream::write`,
and `Stream::read`, but those are implementation facts of the handler,
not a reason to move the HTTP client into `std`.

This boundary is intentional because a real HTTP client owns policy-heavy
behavior: redirects, cookies, proxies, authentication headers, retries and
backoff, streaming bodies, compression, caching, connection pooling, TLS policy,
body limits, timeout and cancellation, trace/replay/idempotency metadata, and
SSRF protection. Those APIs are expected to evolve in EDK, while the low-level
runtime substrate remains small and stable.

Applications can import `edk.http.{get, post}` so users
experience HTTP as part of the official distribution. `edk.http.client` is for
configured client values and should not become a second execution namespace.
Generic convenience APIs such as `get` and `post` belong at the `edk.http`
package API layer, not in `edk.http.client`. Typed JSON conveniences remain
blocked until a real typed JSON layer exists. This convenience must not be
implemented by a compiler special case, `std.http.request`, or a package-private
host call.

## 2.3 Session Context Processing

EDK/application source owns higher-level history selection, summarization,
tokenizer/model/provider choice, prompts, quality validation and retention/retry
policy. Etas supplies bounded typed messages/history, revision evidence,
conditional publication, receipt reconciliation, ordinary checked model/tool
calls, budgets, cancellation and trace. This does not require a new EDK package
or a compiler-recognized summarizer abstraction.

Implement the workflow with ordinary flows and existing layered package APIs:

```text
std.agent.session.history_page -> bounded history + revision fence
  -> application selection/token counting
  -> checked summary flow or Agent call
  -> output/provenance validation
  -> prepare_context -> operation reference bound to content/fence
  -> publish_context -> confirmed outcome or unknown
  -> reconcile_context when the publication outcome is uncertain
```

Keep selection and summary strategies separate from the storage adapter. Never
run inference inside a database transaction or use a private Session host
callback. A tokenizer may be an explicit library/provider dependency; absence
must not become a fake exact token count. Provider usage and local estimates
remain distinguishable, and existing model request limits still apply.

Publication rejects stale history or context versions. The application chooses
whether to reread/recompute and configures retention; Etas executes bounded
retention, archival, deletion and storage compaction without generating content.
Publishing context does not authorize implicit deletion. Unknown commit outcomes
use query-only reconciliation, not unconditional retry. Persist operation evidence explicitly when recovery
across a process crash is required. Cancellation may coexist with a committed
publication and never implies rollback. `SessionContextContent` retains source
history and producer provenance. Publication does not certify semantic accuracy
or increase trust; ordinary validation and prompt-channel checks still apply.
Receipts report actual backend durability, not an application assertion.

The Session APIs and this ownership boundary are now specified in
[Sessions And Conversations](../../../etas/docs/design/03-agents-tools-prompts-memory.md#33-sessions-and-conversations);
see [Storage Design](../../../etas-core/docs/architect/etas-storage-design.md) for
implementation contracts. EDK can target these public APIs; missing registration
or behavior must be evidenced as an implementation gap, not a pending decision
about whether Host should generate summaries. Do not add private host bindings,
mock summaries or an automatic compactor fallback. `SummaryPlusRecent` without
a published summary is a recent-only view with explicit absence; it never
generates content or claims full history. Budget exhaustion follows limit
semantics. Production EDK provider validation is separate from Etas core
acceptance. Test context reuse,
bounded reads, stale-publication conflicts, lost acknowledgements, cancellation,
and absence of implicit deletion/model calls in the underlying storage API.

## 3. Dependency direction

Every package uses the public standard library. The only inter-package
dependencies are `edk-docs` and `edk-pdf` importing `edk-workspace` for
checked paths. Web search and crawling consume structural URL and response
values without selecting a transport. The JSON document package delegates
string escaping to `std.json` and retains indexed access, array reading
and number lexemes for applications.

## 4. Effect And Action Model

EDK effects are package-defined authority boundaries. They are not standard
library effects.

EDK action names should be package-owned and explicit:

```text
EdkHttp::request
EdkWeb::search
EdkWorkspace::read<R, P>
EdkWorkspace::write<R, P>
EdkEmail::send<A>
EdkDb::query
EdkVector::search
EdkBrowser::navigate
EdkGitHub::issue_create<R>
```

EDK must not reintroduce raw capability strings. Authority must remain visible as
effect/action facts so frontend analysis, trace-spec checking, handler dispatch,
trace, replay, and deployment manifests see the same boundary.

## 5. Package API Shape

Each integration package should expose these layers when useful:

| Layer | Owned artifact | Purpose |
|---|---|---|
| Effect/action declarations | `EdkX::action<...>` | Static authority boundary |
| Package implementation handler | package exported handler value | Source-visible execution over public substrate, applied explicitly by public APIs |
| Flow wrapper | ordinary Etas flow | Ergonomic source API |
| Tool wrapper | ordinary Etas tool | Explicit model-callable API |
| Mock profile | package metadata and test bindings | Deterministic testing |
| Trace-spec templates | package examples | Safe default use |

Public flow/tool signatures, effect rows, action parameters, tool schemas,
default trust labels, determinism classes, idempotency metadata, and replay
behavior are compatibility surface.

## 6. Implementation and verification

Public flows and tools have ordinary checked Etas bodies. Source code installs
any default handler explicitly. An escaping action needs a handler supplied
by the caller or host. See [package verification](../../tests/package-status.md)
for build, consumer and runtime results.

## 7. Package set

The [workspace manifest](../../etas.toml) lists the optional packages.
Their [package index](../../packages/README.md) describes their current scope.

## 8. Testing Architecture

EDK tests should cover source-level and runtime-level contracts:

- package graph and public metadata checks;
- type checks;
- effect summary checks;
- trace-spec acceptance/rejection examples;
- handler examples;
- golden traces;
- interpreter smoke tests;
- diagnostics for negative examples;
- substrate coverage checks.

Golden effect summaries are semantic contracts. Golden traces are runtime
behavior contracts.

## 9. Safety Defaults

EDK should be safe by default:

- external content should return `Untrusted<...>` unless explicitly sanitized;
- writes, sends, mutations, browser actions, payments, deployment, and command
  execution should be high-impact actions;
- high-impact actions should ship suggested trace-spec templates;
- non-idempotent operations should expose idempotency keys where applicable;
- static selectors describe checked types and regions. Runtime resources belong
  in action payloads and must be checked by the responsible handler.
