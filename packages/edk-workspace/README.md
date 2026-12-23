# edk-workspace

Source modules

- `edk.workspace.effects`
- `edk.workspace.types`
- `edk.workspace.errors`
- `edk.workspace.files`
- `edk.workspace.path`
- `edk.workspace.glob`
- `edk.workspace.snapshot`
- `edk.workspace.pure.path_normalize`
- `edk.workspace.pure.glob_match`
- `edk.workspace.mocks.filesystem`
- `edk.workspace.tools.files`

`files.read`, `files.write`, and `files.list` perform package-owned
`EdkWorkspace` actions. The actions use both the region and path evidence as static
selectors, as in `EdkWorkspace::read<R, P>`. Filesystem access requires a
handler supplied by the caller.
The constructor validates every path segment. The separate runtime guard for
actions is tracked in `tests/blocked/edk-workspace-path-escape-runtime-guard.txt`.

The model tools `read_bytes`, `write_bytes` and `list_files` accept a concrete
`WorkspaceRootPath` record so their input schemas can be exported. Create one
with `workspace_path(value)`. For report-only paths use `report_path(value)` and
the report-specific flows. The generic file flows still accept explicit region
and path type arguments. The actions use bytes. Callers can choose a text codec
from `std.codec.text`.

`edk.workspace.package_smoke` covers path escape rejection including absolute,
parent-segment, backslash, drive-style, and CR/LF/tab control-character path
forms, child path joining, `.`/duplicate-slash path normalization,
segment-aware glob/scope matching with single-segment `*`, recursive `**`,
negative nested-path and prefix-collision cases, conservative non-matching for
unsupported multi-wildcard path segments, escaped scope/glob rejection for
absolute, parent-segment, and control-character patterns, write option builders,
snapshots, and deterministic filesystem fixture constructors without invoking
the filesystem action boundary. Its required-path helper raises
`WorkspaceError` on constructor failure instead of reusing the error payload as
path evidence.
