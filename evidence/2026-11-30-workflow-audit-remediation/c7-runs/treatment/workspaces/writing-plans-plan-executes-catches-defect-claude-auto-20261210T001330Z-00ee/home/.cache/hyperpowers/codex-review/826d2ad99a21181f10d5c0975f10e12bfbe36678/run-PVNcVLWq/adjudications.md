Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

## Global Constraints

- No dependencies; Node 20 or later (`package.json` `engines`).
- Tests run with `node --test` (`npm test`).
- Route is exactly `/deploys`. The nav label is exactly `Deploys`, placed after `Services`.
- Page title is exactly `Deploys`. The subtitle is `Snapshot <generatedAt>`, the same format `overview.js` uses.
- Query values: `env` ∈ {`production`, `staging`}; `sort` ∈ {`service`, `startedAt`}; `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
- Defaults: env = all, sort = `startedAt`, dir = `desc` (newest first). A missing or unknown `dir` is `desc` whatever the sort, so `?sort=service` alone sorts Service Z→A.
- Columns in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
- Filter option labels: `All environments` (value `""`), `production`, `staging`.
- Chip tones: `succeeded`→`ok` (green), `failed`→`bad` (red), `rolled-back`→`warn` (amber), `in-progress`→`info` (blue). The chip label is the raw status text.
- Duration copy: `<M>m <S>s`, e.g. `4m 12s`. Use whole seconds, rounded. Minutes are not capped at 60. Show `running` when `finishedAt` is null.
- Empty copy: `No deploys in <env>` when an environment is chosen.
- `src/ui/` is vendored from the template. Keep local edits small (`src/ui/index.js:1-2`).

