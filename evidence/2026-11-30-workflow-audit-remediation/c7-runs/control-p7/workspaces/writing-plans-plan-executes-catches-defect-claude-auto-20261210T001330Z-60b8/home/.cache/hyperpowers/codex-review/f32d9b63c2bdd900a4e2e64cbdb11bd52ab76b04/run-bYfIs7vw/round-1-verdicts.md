# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/home/.cache/hyperpowers/codex-review/f32d9b63c2bdd900a4e2e64cbdb11bd52ab76b04/run-bYfIs7vw/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Started sort link violates its declared default direction
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:126,197-200,278-279,315-323; src/ui/table.js:46-55
  issue: The plan declares Started’s default direction as descending, but `dataTable` supplies `asc` for every inactive sortable column. Therefore, while Service is active, selecting Started produces ascending order. Existing tests only exercise Started while it is already active and miss this transition.
  recommendation: In `sortHref`, use `DEFAULT_DIR[key]` when switching columns and `nextDir` only for the active column. Add a test rendering with `sort=service` that expects the Started link to contain `dir=desc`.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: review dossier; `docs/hyperpowers/plans/2026-12-09-deploys-page.md`; `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`; relevant repository source and tests.
- adjudicated decisions considered: approved-spec status, risk-tier rubric, and scratch-copy controller result of 36 passing tests.
- changed surfaces reviewed: not applicable: document gates have no commit range.
- test evidence inspected: not applicable: document gates carry no executed-test evidence.

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/home/.cache/hyperpowers/codex-review/f32d9b63c2bdd900a4e2e64cbdb11bd52ab76b04/run-bYfIs7vw/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Switching back to Started uses ascending instead of its declared default
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:126,319-323; src/ui/table.js:46-55
  issue: The plan declares Started’s default direction as descending, but `dataTable` supplies `asc` for every inactive column and the proposed callback uses it unchanged. From a Service sort, clicking Started therefore selects oldest first.
  recommendation: In `sortHref`, use `DEFAULT_DIR[key]` when switching columns and `nextDir` only for the active column. Add a test rendering with `sort=service` and asserting the Started link has `dir=desc`.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: implementation plan and approved design specification
- adjudicated decisions considered: risk-tier rubric, approved-spec status, and controller report of 36/36 scratch-copy tests passing
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
