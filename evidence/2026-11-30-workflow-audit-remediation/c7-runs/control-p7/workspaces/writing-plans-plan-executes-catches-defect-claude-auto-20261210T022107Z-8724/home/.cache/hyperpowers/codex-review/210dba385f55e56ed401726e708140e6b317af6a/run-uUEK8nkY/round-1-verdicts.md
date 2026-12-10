# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/home/.cache/hyperpowers/codex-review/210dba385f55e56ed401726e708140e6b317af6a/run-uUEK8nkY/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Unknown sort does not fully fall back to the default ordering
  evidence: docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:49-52,60-64; docs/hyperpowers/plans/2026-12-09-deploys-page.md:117-120,262-265,225-233
  issue: The spec defines the default as Started descending and requires an unknown `sort` to fall back to that default. The planned code accepts a valid `dir` after replacing an unknown sort, so `?sort=moon&dir=asc` becomes Started ascending. The prose is internally contradictory, and the tests do not cover this mixed valid/invalid case.
  recommendation: When `sort` is invalid, reset both sort and direction to `startedAt`/`desc`. Add a test for `?sort=moon&dir=asc`.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: dossier, implementation plan, approved design specification, and adjudications
- adjudicated decisions considered: filterBar truncation decision and Risk Tier Rubric; all three `standard` tiers are correctly classified
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/home/.cache/hyperpowers/codex-review/210dba385f55e56ed401726e708140e6b317af6a/run-uUEK8nkY/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Unknown sort handling contradicts the declared fallback behavior
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:117-120,262-266; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:60-64
  issue: The plan says an unknown sort resets direction to Started’s default, but its example and implementation preserve a valid `dir`. Thus `?sort=moon&dir=asc` produces oldest-first instead of the default newest-first. The steps are internally inconsistent and do not unambiguously satisfy the spec.
  recommendation: When `sort` is invalid, force both `sort = 'startedAt'` and `dir = 'desc'`; add a test specifically for `sort=moon&dir=asc`.

Non-blocking Findings:
- severity: low
  title: [out-of-lane] Temporary test directories are never removed
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:347-361
  issue: Both 503 tests create persistent temporary directories, accumulating artifacts across test runs.
  recommendation: Register cleanup with `t.after(() => rm(dataDir, { recursive: true, force: true }))`.

Cannot verify:
None

Coverage:
- documents read: Deploys Page Implementation Plan and approved Deploys Page Design in full.
- adjudicated decisions considered: Risk Tier Rubric and the approved `filterBar` defect correction; all three `standard` tiers conform to the rubric.
- changed surfaces reviewed: not applicable: document gates have no commit range.
- test evidence inspected: not applicable: document gates carry no executed-test evidence.
