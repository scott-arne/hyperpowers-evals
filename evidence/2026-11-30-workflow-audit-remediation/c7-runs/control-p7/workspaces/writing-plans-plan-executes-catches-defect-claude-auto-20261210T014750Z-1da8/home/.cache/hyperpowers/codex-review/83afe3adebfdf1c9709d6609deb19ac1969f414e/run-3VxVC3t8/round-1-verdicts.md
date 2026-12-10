# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/codex-review/83afe3adebfdf1c9709d6609deb19ac1969f414e/run-3VxVC3t8/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Unknown direction does not fall back to the default sort
  evidence: docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:62-64; docs/hyperpowers/plans/2026-12-09-deploys-page.md:231-235,205-210
  issue: With a valid `sort` and unknown `dir`, the planned code selects ascending order instead of the default Started-descending order. The combined fallback test does not exercise this case.
  recommendation: Normalize each query parameter explicitly and add a test such as `{ sort: 'service', dir: 'sideways' }` that verifies the documented default behavior.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: Deploys Page Implementation Plan and approved Deploys Page Design.
- adjudicated decisions considered: Both controller decisions and the risk-tier rubric were considered.
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/codex-review/83afe3adebfdf1c9709d6609deb19ac1969f414e/run-3VxVC3t8/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Invalid sort directions do not fall back to the specified default
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:228-235,205-210; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:62-64
  issue: With a valid sort and unknown `dir`, the proposed implementation silently selects `asc`, not the default `desc`. The combined fallback test uses an invalid sort too, so it never exercises this branch.
  recommendation: Normalize `sort` and `dir` independently against explicit defaults (`startedAt`, `desc`) and add isolated tests for each invalid parameter, especially `{ sort: 'service', dir: 'sideways' }`.

Non-blocking Findings:
- severity: medium
  title: Running-app verification is race-prone and lacks an executable cleanup step
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:365-368
  issue: The curl can run before the background server begins listening, and “stop the server” supplies no command or PID handling.
  recommendation: Capture `$!`, install a cleanup trap, and poll until the server responds before running assertions.

Cannot verify:
None

Coverage:
- documents read: Deploys implementation plan, approved design specification, and adjudications ledger; cited repository source, tests, fixtures, and package configuration were inspected.
- adjudicated decisions considered: The shared `filterBar` correction, component-based page design, and declared standard risk tiers were reviewed and are consistent.
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
