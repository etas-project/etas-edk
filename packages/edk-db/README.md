# edk-db

Modules:

- `edk.db.effects`
- `edk.db.types`
- `edk.db.errors`
- `edk.db.sql`
- `edk.db.pool`
- `edk.db.transaction`
- `edk.db.pure.sql_check`
- `edk.db.pure.row_decode`
- `edk.db.mocks.in_memory`
- `edk.db.tools.query`

`sql.query` and `sql.exec` perform package-owned `EdkDb::query` and
`EdkDb::exec` actions. No default database handler is published yet.

`DatasourceRef` is part of each request payload. The application supplies a
database handler, enforces authorization, and translates the parameters using
its driver. This package exposes no connection or transaction handler.

`is_valid_query_params` and `is_valid_command_params` validate up to 1,024
parameters. Larger inputs fail validation. The SQL classifier is a keyword
heuristic. It cannot establish that a query is safe to execute.

`edk.db.package_smoke` covers conservative SQL classification, including mixed
readonly/mutation statements, semicolon-delimited statement boundaries,
CR/LF/tab whitespace normalization, comment-adjacent and function-style keyword
boundaries, leading block-comment keyword prefixes such as
`/*leading*/delete`, high-impact mutation keywords such as
`merge`/`grant`/`call`, and conservative admin/session mutation keywords such
as `vacuum`, `analyze`, `pragma`, `set`, `use`, `lock`, and `refresh`. It also
covers a readonly identifier negative case such as `deleted_at`, savepoint
transaction statements, named placeholder validation for `:name` and `@name`
parameters, row cell lookup, pool options, transaction option records, and
deterministic query/exec result constructors without invoking a database
handler.
The `explain_query` tool exposes this classifier without invoking a
database handler. Neither `query_readonly` nor `run_migration` is exported.
