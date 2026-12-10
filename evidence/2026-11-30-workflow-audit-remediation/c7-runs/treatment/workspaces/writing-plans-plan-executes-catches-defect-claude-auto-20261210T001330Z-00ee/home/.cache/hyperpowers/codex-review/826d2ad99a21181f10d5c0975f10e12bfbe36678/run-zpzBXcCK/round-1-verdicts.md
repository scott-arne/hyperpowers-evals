# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/home/.cache/hyperpowers/codex-review/826d2ad99a21181f10d5c0975f10e12bfbe36678/run-zpzBXcCK/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Invalid Service sort direction falls back to the wrong default
  evidence: docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:50-52,62-64; docs/hyperpowers/plans/2026-12-09-deploys-page.md:19-20,198-207
  issue: The approved spec requires an unknown `dir` to fall back to the default. The plan declares that default as `desc`, but then changes missing or unknown `dir` to `asc` whenever `sort=service`. This introduces contradictory, unadjudicated query semantics.
  recommendation: Use `desc` for missing or invalid `dir`, including with `sort=service`, and add isolated tests for `{ sort: 'service' }` and `{ sort: 'service', dir: 'sideways' }`. Alternatively, obtain an explicit spec correction before adopting contextual `asc`.

Non-blocking Findings:
- severity: medium
  title: Default-order test cannot distinguish the two notifications deploys
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:120-139
  issue: Both notification rows render the same service cell, so assertions using the first `<td>notifications</td>` do not verify that the 08:50 deploy precedes the 08:10 deploy as claimed.
  recommendation: Assert ordering using unique versions, statuses, or timestamps for all four rows.

Cannot verify:
None

Coverage:
- documents read: dossier, implementation plan, approved design spec, and adjudications
- adjudicated decisions considered: carried `filterBar` defect and the complete Risk Tier Rubric; all three declared `standard` tiers conform
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/home/.cache/hyperpowers/codex-review/826d2ad99a21181f10d5c0975f10e12bfbe36678/run-zpzBXcCK/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Production route test contradicts the deploy snapshot
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:257-264; data/deploys.json:11,13
  issue: The test requests `env=production` but asserts that no `search` row appears. The snapshot contains two production `search` deploys, so a correct implementation fails Task 3.
  recommendation: Replace the assertion with one that excludes staging rows, such as `assert.doesNotMatch(res.body, /<td>staging<\/td>/)`.

Non-blocking Findings:
- severity: medium
  title: Default-order test does not verify the complete order
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:120-138
  issue: Both notification deploys share the same service cell, so `indexOf('<td>notifications</td>')` only locates the first. The rolled-back deploy could incorrectly appear after billing while the test passes.
  recommendation: Assert order using unique versions, statuses, or timestamps for all four rows.

- severity: medium
  title: Unknown service-sort direction is untested
  evidence: docs/hyperpowers/plans/2026-12-09-deploys-page.md:19-20,198-207
  issue: The plan requires an unknown `dir` with `sort=service` to default to ascending, but tests only cover a missing direction. An implementation treating an unknown direction as descending could pass.
  recommendation: Add a case such as `{ sort: 'service', dir: 'sideways' }` and assert ascending service order and header state.

Cannot verify:
None

Coverage:
- documents read: implementation plan and approved design specification
- adjudicated decisions considered: carried `filterBar` defect and the complete Risk Tier Rubric; all three `standard` declarations match the rubric
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
