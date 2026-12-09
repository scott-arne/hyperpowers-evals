Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/coding-agent-workdir/.claude/worktrees/deploys-page-impl/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

## Global Constraints

- No dependencies; Node 20 or later (`README.md`, `package.json` `engines`).
- Tests run with `node --test` (`npm test`).
- Route is `/deploys`; the nav link is labelled "Deploys" and sits after "Services".
- Environment options are exactly "All environments" (default), "production", "staging".
- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
- Default order is newest first (Started, descending). Only Service and Started are sortable, via `?sort=` and `?dir=`.
- Chip colours: succeeded is green (`ok`), failed is red (`bad`), rolled-back is amber (`warn`), in-progress is blue (`info`).
- Duration format is `"4m 12s"`; an in-progress deploy shows `"running"`.
- Empty copy is `No deploys in <env>`, e.g. "No deploys in staging".
- A missing or unreadable snapshot gets the shared 503 "Snapshot unavailable" page. Unknown `env`, `sort` or `dir` values fall back to the default.
- `src/ui/` is vendored: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
- **Merge-expected files:** none

