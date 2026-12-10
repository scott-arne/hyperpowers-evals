# Round 1 verdicts (task gate)

## Lens: correctness

- verdict: blocking
- blocking: 1
- reason: json payload: needs-attention
- job: review-mxgufs2j-oyoecs
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-PPBQg9Lu/lens-correctness-capture

Findings:
- high: Invalid sort does not restore the complete default sort (src/pages/deploys.js:31)
  The default is the pair `startedAt/desc`, but `sort` and `dir` are normalized independently. Thus `?sort=bogus&dir=asc` becomes `startedAt/asc`, displaying oldest deploys first rather than falling back to the required newest-first default. The valid direction is also retained in the filter form, perpetuating the bad state. Existing tests only cover cases where both values are invalid.
  recommendation: When `sort` is invalid or missing, reset both sort and direction to `startedAt/desc`; only honor an explicit direction in conjunction with a valid sort. Add mixed-validity tests such as `{sort:'author', dir:'asc'}`.

## Lens: contracts-and-integration

- verdict: blocking
- blocking: 1
- reason: json payload: needs-attention
- job: review-mxgufstn-k7fgvz
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-PPBQg9Lu/lens-contracts-and-integration-capture

Findings:
- high: Started sorting compares timestamp text instead of instants (src/pages/deploys.js:41)
  Both the pre-sort and dataTable sort use string collation. Valid ISO timestamps with different offsets therefore order incorrectly. A probe with 09:00+02:00 (07:00Z) and 08:00Z rendered 07:00Z first under the default newest-first sort, misleading on-call users about deployment recency.
  recommendation: Sort startedAt using parsed epoch values, including a column value accessor for dataTable, and add tests covering equivalent ISO formats or differing offsets in both directions.

## Lens: tests-and-evidence

- verdict: blocking
- blocking: 1
- reason: json payload: needs-attention
- job: review-mxguftkw-f3a0y8
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-PPBQg9Lu/lens-tests-and-evidence-capture

Findings:
- high: Unknown sort incorrectly preserves a supplied direction (src/pages/deploys.js:31)
  For `?sort=bogus&dir=asc`, `sort` falls back to `startedAt` but `dir` remains `asc`, producing oldest-first output. The required default is `startedAt/desc`. The fallback test misses this because it supplies an invalid direction alongside the invalid sort, so all tests pass while the mixed case fails.
  recommendation: Only accept `dir` when `sort` is valid; otherwise reset both to `startedAt/desc`. Add tests for invalid or missing `sort` paired with each valid direction.
