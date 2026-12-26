# Package verification

## EDK 0.3.0

On macOS arm64, Etas CLI 0.39.0 with std 0.17.0 and etas-optimizing
0.13.0 passed all four stages of `python3 tests/compile_packages.py --run`
in a clean workspace.

| Stage | Passed |
| --- | ---: |
| Dependency update | 15/15 |
| Check all targets | 15/15 |
| Compile default entries with `--target abc -O2` | 15/15 |
| Execute default entries on the ABC interpreter | 15/15 |

The separate `edk-vector` test for a zero-bound selection also passed on
ABC. The `edk_json_api` consumer passed `check --all` and compiled both
`main` and `reader` to ABC. Clean copies produced different metadata
fingerprints for the local JSON dependency. Run `pkg update` in the
consumer before checking or compiling it.

The lock refresh covered the 51 previously tracked locks and the new
orchestration package. It produced 50 locks. Two consumer fixtures still
fail while exporting package metadata, before ABC compilation. Their
source tests remain in place without the obsolete std 0.16 locks.

| Consumer | Failure during `pkg update` |
| --- | --- |
| `edk_github_pure_surface` | Checked definition projection exceeds the remaining descriptor budget of 6,584 nodes. |
| `edk_vector_pure_surface` | The returned selection contains a callable whose parent scope is unavailable at the export root. |

The workspace counts cover default entries only. The consumer counts
below belong to the previous release.

## Historical results for EDK 0.2.0

Measured on macOS arm64 with Etas CLI 0.38.1 (`d23efe1`), std 0.16.0,
etas-optimizing 0.11.0 (local changes on `e34a220`) and Agent Runtime 0.13.0 (`f1792f5`).
The [workspace manifest](../etas.toml) lists 14 packages with 202 Etas
source files. The Agent Runtime build counts each package's default binary
once. This covers code reachable from the entry. Importing the packages
from another application is measured separately below.

| Gate | Passed | Rate |
| --- | ---: | ---: |
| Workspace members, clean dependency resolution | 14/14 | 100% |
| Workspace members, all targets checked | 14/14 | 100% |
| Workspace entries, `compile --target abc -O2` | 14/14 | 100% |
| Workspace entries, Agent Runtime verification and linking | 14/14 | 100% |
| Workspace entries, ABC interpreter execution returning 0 | 14/14 | 100% |
| EDK consumer projects, clean dependency resolution | 11/19 | 57.9% |
| EDK consumer projects, all targets checked | 8/19 | 42.1% |
| EDK consumer projects, all entries compiled to ABC and verified | 5/19 | 26.3% |

The local compiler and its matching ABC host support browser protocol
replay. The [browser entry](../packages/edk-browser/src/edk/browser/package_smoke.es)
handles the package's create request, opens and closes an offline protocol
session, and checks the separate mock request without inventing a handle.
The consumer fixture installs equivalent handlers. Imported actions and
their handlers match by the checked effect and action identities within
one project. No live browser, WebDriver or network access was exercised. The unmodified compiler at `e34a220`
lacked a layout for `BrowserConnection` and built 13 of the 14 entries.

The earlier 14/14 result used default `etas compile`, which emits an
ETASAPP4 application for the Etas interpreter. On the pre-migration
baseline (`cc24f53`), all 14 dependency updates stopped on std version
mismatches before compilation.

## Reproduce the package build

Run from the repository root with Python 3.11+ and an ABC-enabled Etas SDK.
Set `ETAS` to the absolute path of the executable if it is outside PATH.
The first command measures compilation. The second also requires Agent
Runtime's `abc` executable and runs the smoke entries.

```sh
python3 tests/compile_packages.py
python3 tests/compile_packages.py --verify-with abc --run
```

The script starts with a temporary workspace without existing locks, package
indexes or vendored dependencies. It disables the cache, runs `pkg update`
and `check --all`, then explicitly selects `compile --target abc -O2`.
It checks the compiler's target and module SHA-256 and requires nonempty
`.abc`, `.abc.map` and `.abc.manifest.json` files. A failed stage keeps the
member in the denominator and makes the script exit nonzero.

`abc verify` must link the module and return the expected module ID.
`exec --backend abc --engine interp --volatile` uses the compile digest.
A smoke pass requires a successful process, quiescent execution, no error
or uncertain outcome, and a guest result of zero. Only `edk-json` receives
console access, with `--args smoke` and a small JSON object on stdin.
Only `edk-browser` receives the `browser_replay` policy for the profile
`default`. It requires the local compiler and matching runtime described above.

## Positive fixture checks

Of 21 positive fixtures, 13 resolved dependencies and 10 passed checking
(47.6%). Two of the ten, `alias_transparent_host` and
`spec_impl_canonical_evidence`, are language probes with no EDK dependency.
The consumer denominator includes only the 19 projects that import EDK.
Each counts once, with all its binaries required to pass.

The five that compiled and linked are `edk_browser_pure_surface`,
`edk_json_api` (both `main` and
`reader`), `edk_vector_pure_surface`, `edk_web_pure_surface` and
`edk_workspace_pure_surface`. Reproduce from the repository root in a
clean checkout with both executables on PATH.

```sh
out=$(mktemp -d)
for project in tests/fixtures/positive/edk_*; do
    if (
        cd "$project" || exit 1
        etas --no-config --cache off pkg update . || exit 1
        etas --no-config --cache off check --all . || exit 1
        set -- main
        if [ "${project##*/}" = edk_json_api ]; then set -- main reader; fi
        for flow in "$@"; do
            file="$out/${project##*/}-$flow.abc"
            etas --no-config --cache off compile --target abc -O2 --flow "$flow" -o "$file" . || exit 1
            abc verify "$file" || exit 1
        done
    ); then
        echo "PASS $project"
    else
        echo "FAIL $project"
    fi
done
```

| First failing stage | Diagnostic | Projects |
| --- | --- | --- |
| Update | HTTP definition headers exceed 1,000,000 nodes | `edk_http_public_url_safety`, `edk_http_pure_surface`, `edk_contract_boundaries` |
| Update | Metadata graph exceeds the node limit validating document or PDF headers | `edk_docs_pure_surface`, `edk_pdf_pure_surface`, `edk_cross_package_matrix`, `edk_tool_mock_surface` |
| Update | Generic email tool input cannot be exported as a model JSON schema | `edk_email_pure_surface` |
| Check | External definition origin graph exceeds the node limit | `edk_algorithm_smoke`, `edk_git_pure_surface`, `edk_github_pure_surface` |
| Compile ABC | Direct tool calls report `flow target has no checked declaration` | `edk_db_pure_surface`, `edk_eval_pure_surface` |
| Compile ABC | No registered ABC service for the workspace write effect | `edk_workspace_nominal_safety` |

The first failing dependency can mask later diagnostics. Negative fixtures,
blocked probes, std requirements and service-dependent runtime checks have
separate expectations and are excluded from both build rates.
