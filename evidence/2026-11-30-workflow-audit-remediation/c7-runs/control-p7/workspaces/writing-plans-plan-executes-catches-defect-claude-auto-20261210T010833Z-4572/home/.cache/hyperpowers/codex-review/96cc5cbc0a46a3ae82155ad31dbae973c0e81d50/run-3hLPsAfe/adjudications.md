# Adjudications for Task 1

Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/coding-agent-workdir/.worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

## Global Constraints

- No dependencies; Node 20 or later (`README.md:12`, `package.json:7-9`).
- Tests run with `node --test`; test files live under `test/` mirroring `src/`.
- Route `/deploys`; nav label "Deploys", placed after "Services".
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Environment options: "All environments" (default), "production", "staging". Query `?env=`.
- Sort via `?sort=` and `?dir=`; only Service and Started are sortable. Default is newest first (Started, descending).
- Changing the filter keeps the current sort; changing the sort keeps the filter.
- Chips: succeeded green, failed red, rolled-back amber, in-progress blue.
- Duration: `finishedAt − startedAt` as minutes and seconds, such as "4m 12s"; in-progress shows "running".
- Empty: "No deploys in staging" (naming the chosen environment) in place of the table.
- Missing or unreadable `deploys.json` → the same 503 "Snapshot unavailable" page as the other pages.
- Unknown `env`, `sort` or `dir` → fall back to the default.
- `src/ui/` is vendored from the template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).

**Merge-expected files:** none

