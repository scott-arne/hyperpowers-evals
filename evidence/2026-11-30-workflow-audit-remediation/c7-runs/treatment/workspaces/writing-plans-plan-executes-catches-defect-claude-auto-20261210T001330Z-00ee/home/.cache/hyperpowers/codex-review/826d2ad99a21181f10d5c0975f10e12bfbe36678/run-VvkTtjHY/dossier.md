# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/home/.cache/hyperpowers/codex-review/826d2ad99a21181f10d5c0975f10e12bfbe36678/run-VvkTtjHY/adjudications.md

	1	Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	2	
	3	## Global Constraints
	4	
	5	- No dependencies; Node 20 or later (`package.json` `engines`).
	6	- Tests run with `node --test` (`npm test`).
	7	- Route is exactly `/deploys`. The nav label is exactly `Deploys`, placed after `Services`.
	8	- Page title is exactly `Deploys`. The subtitle is `Snapshot <generatedAt>`, the same format `overview.js` uses.
	9	- Query values: `env` ∈ {`production`, `staging`}; `sort` ∈ {`service`, `startedAt`}; `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
	10	- Defaults: env = all, sort = `startedAt`, dir = `desc` (newest first). A missing or unknown `dir` is `desc` whatever the sort, so `?sort=service` alone sorts Service Z→A.
	11	- Columns in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
	12	- Filter option labels: `All environments` (value `""`), `production`, `staging`.
	13	- Chip tones: `succeeded`→`ok` (green), `failed`→`bad` (red), `rolled-back`→`warn` (amber), `in-progress`→`info` (blue). The chip label is the raw status text.
	14	- Duration copy: `<M>m <S>s`, e.g. `4m 12s`. Use whole seconds, rounded. Minutes are not capped at 60. Show `running` when `finishedAt` is null.
	15	- Empty copy: `No deploys in <env>` when an environment is chosen.
	16	- `src/ui/` is vendored from the template. Keep local edits small (`src/ui/index.js:1-2`).
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/home/.cache/hyperpowers/sdd/826d2ad99a21181f10d5c0975f10e12bfbe36678/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	`src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and `formatDuration(startedAt, finishedAt)`.
	7	env/sort/dir are resolved against the allowed sets with defaults (all, startedAt, desc) before rendering.
	8	Deploys are filtered by env, pre-sorted by startedAt descending, then passed to `dataTable` with `sort`, `sortHref`
	9	and `empty`. Status uses `statusChip` (unknown status maps to `muted`). The filter bar uses `selectField` and
	10	`keep: { sort, dir }`.
	11	
	12	## Covering commands
	13	- `node --test test/pages/deploys.test.js` -> `ℹ pass 13`, `ℹ fail 0`
	14	- `npm test` -> `ℹ tests 33`, `ℹ pass 33`, `ℹ fail 0`
	15	
	16	## TDD evidence
	17	- RED: with only the test file present, `node --test test/pages/deploys.test.js` failed with
	18	  `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/pages/deploys.js'` (1 failing file).
	19	- GREEN: after implementing, 13/13 pass; full suite 33/33.
	20	
	21	## Files changed
	22	- src/pages/deploys.js (new)
	23	- test/pages/deploys.test.js (new, brief's 13 tests verbatim plus a fixture)
	24	
	25	## Self-review
	26	- Brief tests used verbatim; the fixture's non-specified fields (id, version, author) are my own.
	27	- Column keys, sortable only on service and startedAt, sortHref param order (env, sort, dir), empty titles match the brief.
	28	- Did not touch server or layout. Commit message and trailer as instructed.
	29	
	30	## Concerns
	31	None. The `Started` column shows the raw ISO string (the brief gives no formatting).


## Changed surfaces

 src/pages/deploys.js       |  78 ++++++++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 101 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 179 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
