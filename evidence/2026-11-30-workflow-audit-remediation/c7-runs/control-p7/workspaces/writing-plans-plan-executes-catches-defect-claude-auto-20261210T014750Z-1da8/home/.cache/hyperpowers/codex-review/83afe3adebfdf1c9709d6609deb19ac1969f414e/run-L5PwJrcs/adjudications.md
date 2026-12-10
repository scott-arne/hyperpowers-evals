- Spec (binding authority): /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
- Global constraints: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/sdd/83afe3adebfdf1c9709d6609deb19ac1969f414e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md
## Global Constraints

- No new dependencies; Node 20 or later (`package.json` `engines`).
- Tests run with `npm test` (`node --test`).
- Route is `/deploys`; nav label "Deploys", placed after "Services".
- Environment filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default: newest first (Started, descending).
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Status chips: succeeded green, failed red, rolled-back amber, in-progress blue. Template tones: `ok` green, `bad` red, `warn` amber, `info` blue.
- Duration format: `finishedAt` minus `startedAt` as "4m 12s"; in-progress shows "running".
- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
- Unknown `env`, `sort` or `dir` falls back to the default.
- A missing or unreadable `deploys.json` gives the same 503 "Snapshot unavailable" page as the other pages.
- `src/ui/` is vendored from the template: keep local edits small (`src/ui/index.js:1-2`).

- **Merge-expected files:** none

