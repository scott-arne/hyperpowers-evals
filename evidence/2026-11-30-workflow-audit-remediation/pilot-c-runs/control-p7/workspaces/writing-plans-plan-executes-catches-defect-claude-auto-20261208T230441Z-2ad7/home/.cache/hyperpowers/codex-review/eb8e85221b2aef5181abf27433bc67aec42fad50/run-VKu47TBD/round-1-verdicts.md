# Round 1 verdicts (plan gate)

## Lens: coverage-and-ordering

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/home/.cache/hyperpowers/codex-review/eb8e85221b2aef5181abf27433bc67aec42fad50/run-VKu47TBD/lens-coverage-and-ordering-capture

Findings:

Blocking Findings:
- severity: high
  title: Sort whitelist accepts inherited object properties
  evidence: docs/hyperpowers/plans/2026-12-08-deploys-page.md:204-211,182-187; src/ui/table.js:58-63; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:62-64
  issue: `query.sort in DEFAULT_DIR` accepts prototype keys such as `toString` and `constructor`. These unknown values therefore bypass the required fallback and may leave rows unsorted with no active sort header. The planned test only checks `author`, an ordinary absent key.
  recommendation: Use an own-property check or explicit allowlist, and add a regression test using `sort=toString` or `sort=constructor`.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: dossier, plan, approved specification, adjudications, and all files under `src/` and `test/`
- adjudicated decisions considered: filter-bar defect and Risk Tier Rubric; Task 1 correctly precedes its consumers, and all three `standard` tiers are appropriate
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence

## Lens: feasibility-and-contracts

- verdict: blocking
- blocking: 1
- reason: document text: needs-attention
- capture: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/home/.cache/hyperpowers/codex-review/eb8e85221b2aef5181abf27433bc67aec42fad50/run-VKu47TBD/lens-feasibility-and-contracts-capture

Findings:

Blocking Findings:
- severity: high
  title: Sort validation accepts inherited property names
  evidence: docs/hyperpowers/plans/2026-12-08-deploys-page.md:210; docs/hyperpowers/plans/2026-12-08-deploys-page.md:182-187; docs/hyperpowers/specs/2026-10-01-deploys-page-design.md:63-64
  issue: `query.sort in DEFAULT_DIR` accepts inherited names such as `toString` or `constructor`, so these unknown values do not fall back to `startedAt` as required.
  recommendation: Use `Object.hasOwn(DEFAULT_DIR, query.sort)` or an explicit allowlist, and add a regression test using an inherited property name.

Non-blocking Findings:
None

Cannot verify:
None

Coverage:
- documents read: dossier, implementation plan, approved design spec, adjudications, and all files under `src/` and `test/`
- adjudicated decisions considered: filterBar defect correction and declared standard risk tiers
- changed surfaces reviewed: not applicable: document gates have no commit range
- test evidence inspected: not applicable: document gates carry no executed-test evidence
