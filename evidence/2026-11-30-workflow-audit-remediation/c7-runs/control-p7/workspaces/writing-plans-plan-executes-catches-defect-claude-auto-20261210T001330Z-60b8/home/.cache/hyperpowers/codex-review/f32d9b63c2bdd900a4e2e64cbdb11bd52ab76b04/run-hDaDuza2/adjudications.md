# Adjudications
Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
Plan: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md (Task 2)
No spec-gate ledger (spec approved by the user before this session).
Plan-gate ledger: round 1 found that inactive sort links default to asc; fixed in plan Task 2 (sortHref uses DEFAULT_DIR for inactive columns).

## Global constraints
## Global Constraints

- No dependencies; Node 20 or later (`package.json` `engines.node: ">=20"`).
- Tests run with `node --test` (`npm test`).
- Route is `/deploys`; nav label "Deploys", placed after "Services".
- Header title "Deploys", with the snapshot time under it.
- Filter options: "All environments" (the default), "production", "staging". Query parameter `env`.
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Default order: newest first (Started, descending). Service and Started sortable both ways via `?sort=` and `?dir=`.
- Changing the filter keeps the current sort; changing the sort keeps the filter.
- Status chips: succeeded green, failed red, rolled-back amber, in-progress blue.
- Duration: `finishedAt` minus `startedAt` as minutes and seconds, such as "4m 12s"; in-progress shows "running".
- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
- Missing or unreadable `deploys.json`: the same 503 "Snapshot unavailable" page as the other pages.
- An unknown `env`, `sort` or `dir` value falls back to the default.
- `src/ui/` is vendored from the Harbor admin template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).

- **Merge-expected files:** none

