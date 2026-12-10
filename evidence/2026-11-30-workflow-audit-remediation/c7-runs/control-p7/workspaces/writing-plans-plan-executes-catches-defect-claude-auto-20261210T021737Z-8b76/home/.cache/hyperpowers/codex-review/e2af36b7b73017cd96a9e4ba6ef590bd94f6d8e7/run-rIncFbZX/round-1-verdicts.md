# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/codex-review/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/run-rIncFbZX/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Unknown sort can incorrectly retain a valid direction
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:103,200-205,236-239; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:62-64
  issue: The plan requires an unknown sort to fall back to `startedAt`/`desc`, but the implementation independently accepts `dir`. Thus `{ sort: 'author', dir: 'asc' }` produces oldest-first ordering. The proposed test combines an unknown sort with an unknown direction, masking this defect.
  recommendation: When `sort` is invalid, force both `key = 'startedAt'` and `dir = 'desc'`. Add a test pairing an unknown sort with a valid `dir`.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: dossier, adjudications, plan, approved spec, cited source files, tests, fixtures, package metadata, and stylesheet
- adjudicated decisions considered: controller decision and Risk Tier Rubric; all three `standard` task tiers conform
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/codex-review/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/run-rIncFbZX/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Invalid sort can retain a valid direction instead of using the default
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:103,200-205,236-239; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:62-64
  issue: For `{ sort: 'author', dir: 'asc' }`, the proposed implementation selects `startedAt` but retains `asc`, producing oldest-first order. The plan explicitly requires an unknown sort to fall back to `startedAt`/`desc`. Its test only combines an invalid sort with an invalid direction, so it misses this case.
  recommendation: Track whether `sort` is valid and force `DEFAULT_DIR[key]` when it is not. Add separate tests for an invalid sort with each valid direction.

Non-blocking Findings:
- severity: medium
  title: Smoke-test server lifecycle is incomplete and race-prone
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:357
  issue: The step backgrounds the server, immediately curls it without checking readiness, and says “kill the server” without capturing its PID or providing a cleanup command.
  recommendation: Capture `$!`, install a cleanup trap, retry curl until the server is ready, then explicitly kill and wait for the captured PID.

Cannot verify:
None

Coverage:
- documents read: dossier, implementation plan, approved specification, adjudications, and cited repository source, fixtures, and tests
- adjudicated decisions considered: controller decision and Risk Tier Rubric; all three `standard` declarations are consistent with the rubric
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
