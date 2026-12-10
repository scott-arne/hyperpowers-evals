Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
## Global Constraints

- No dependencies; Node 20 or later (`package.json` `engines`).
- Tests run with `node --test` (`npm test`).
- Route `/deploys`; nav link labelled "Deploys", placed after "Services".
- Environment filter options: "All environments" (default), "production", "staging"; query parameter `env`.
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Default order: newest first (Started, descending). Sortable: Service and Started, both directions, via `?sort=` and `?dir=`.
- Status tones: succeeded → green (`ok`), failed → red (`bad`), rolled-back → amber (`warn`), in-progress → blue (`info`).
- Duration: `finishedAt − startedAt` as "4m 12s"; in-progress shows "running".
- Empty filter result: "No deploys in staging" (the chosen environment) instead of the table.
- Unknown `env`, `sort` or `dir` falls back to the default. Missing or unreadable `deploys.json` → the shared 503 "Snapshot unavailable" page.
- `src/ui/` is vendored from the Harbor admin template: keep local edits small (`src/ui/index.js:1-2`).

