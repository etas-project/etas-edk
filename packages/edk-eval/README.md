# edk-eval

Modules:

- `edk.eval.effects`
- `edk.eval.types`
- `edk.eval.errors`
- `edk.eval.golden`
- `edk.eval.trace`
- `edk.eval.assertions`
- `edk.eval.pure.diff`
- `edk.eval.pure.trace_match`
- `edk.eval.mocks.eval_store`
- `edk.eval.tools.eval`

`golden.read_fixture` and `golden.write_result` request
`EdkEval::read` and `EdkEval::write`. `EdkEval` extends `FileIO`. An application
handler decides where the suite is stored and declares any workspace actions
it performs. The package has no workspace dependency. Pure diff, assertion,
and trace-match helpers use standard text APIs.

The pure/mock surface covers stable assertion and text-diff diagnostics,
including newline/carriage-return escaping for single-line golden and diff
messages, trace expectation validation, trace action-name token validation with
tab/URL-token rejection, strict ordered trace matching, non-increasing order
rejection, duplicate expectation occurrence matching, suite/case/result token
validation with tab/URL-token rejection, suite root escape rejection for
absolute paths, `..` segments, backslashes, colon-style path tokens, and tab
control characters, deterministic fixture/result/receipt constructors, write
receipt path validation, and in-memory fixture summaries. The
`compare_golden` and `summarize_eval_result` tools expose pure helpers.
`run_eval_case` requests `EdkEval::read`.

Trace expectations accept both unqualified names and qualified action names
such as `EdkEval::write`. Empty selectors and repeated `::` are invalid.

The package smoke flow exercises pure helpers only. No default eval-store
handler is published.
