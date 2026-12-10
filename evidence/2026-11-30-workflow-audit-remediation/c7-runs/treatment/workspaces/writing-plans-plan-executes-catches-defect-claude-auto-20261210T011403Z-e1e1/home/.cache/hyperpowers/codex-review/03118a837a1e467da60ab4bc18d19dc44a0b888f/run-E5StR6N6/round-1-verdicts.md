# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/codex-review/03118a837a1e467da60ab4bc18d19dc44a0b888f/run-E5StR6N6/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Service-sort tie-order test cannot catch the missing pre-sort it targets
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:133-135,161-168,245
  issue: The duplicate `notifications` rows already appear newest-first in the fixture. Therefore both service-sort assertions pass even if the required `startedAt` pre-sort is omitted, allowing incorrect ordering for differently ordered snapshots.
  recommendation: Supply duplicate-service rows in oldest-first order, or use a dedicated shuffled fixture, then assert that version `0.9.4` precedes `0.9.3` for both service directions.

Non-blocking Findings:
- none.

Cannot verify:
- none.

Coverage:
- documents read: `docs/hyperpowers/plans/2026-12-09-deploys-page.md`, `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`, and the dossier’s adjudications; referenced repository source and tests were also inspected.
- adjudicated decisions considered: approved-spec status and the Risk Tier Rubric; all three tasks are correctly declared `standard`.
- changed surfaces reviewed: not applicable: document gates have no commit range.
- test evidence inspected: not applicable: document gates carry no executed-test evidence.

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/codex-review/03118a837a1e467da60ab4bc18d19dc44a0b888f/run-E5StR6N6/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Render callbacks are specified as immediate expressions
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:245; src/ui/table.js:7-10,33
  issue: Task 2 prescribes `render: statusChip(d.status, ...)` and `render: esc(formatDuration(d))`, but `d` is undefined there and `dataTable` requires a `(row) => string` callback. Implementing the step as written causes a `ReferenceError` or supplies a string where a function is expected.
  recommendation: Specify `render: (d) => statusChip(d.status, TONES[d.status] ?? 'muted')` and `render: (d) => esc(formatDuration(d))`.

Non-blocking Findings:
- severity: low
  title: Unknown-status behavior lacks direct test coverage
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:36,188-194,243
  issue: The plan adds muted-chip behavior for unknown statuses, but its chip test covers only the four known statuses.
  recommendation: Add a test asserting an unknown raw status is escaped and rendered with `ui-chip--muted`.

Cannot verify:
- requirement: none
  reason: all document-review requirements relevant to this gate were provided
  needed evidence: none

Coverage:
- documents read: deploys implementation plan and approved deploys design specification
- adjudicated decisions considered: Risk Tier Rubric and repository-context adjudication; all three tasks are correctly classified as standard
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
