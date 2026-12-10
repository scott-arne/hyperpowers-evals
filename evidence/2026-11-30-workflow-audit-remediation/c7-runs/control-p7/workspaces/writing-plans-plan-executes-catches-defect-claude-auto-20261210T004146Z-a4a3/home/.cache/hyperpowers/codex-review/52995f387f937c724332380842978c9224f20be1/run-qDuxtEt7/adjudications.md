Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

## Global Constraints

- No dependencies; Node 20 or later (README, `package.json` `engines`).
- Route `/deploys`; nav label "Deploys", placed after "Services".
- Query parameters: `env` (`production` | `staging`, default all), `sort` (`service` | `startedAt`), `dir` (`asc` | `desc`). Unknown values fall back to the default.
- Default order: newest first (`startedAt` descending).
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Filter options: "All environments" (default), "production", "staging".
- Status tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
- Duration format: `"4m 12s"`; in-progress shows `"running"`.
- Empty text: `"No deploys in <env>"`, e.g. "No deploys in staging".
- Missing or unreadable `deploys.json`: the shared 503 "Snapshot unavailable" page.
- `src/ui/` is vendored from the template: keep edits there small.
- **Merge-expected files:** none

