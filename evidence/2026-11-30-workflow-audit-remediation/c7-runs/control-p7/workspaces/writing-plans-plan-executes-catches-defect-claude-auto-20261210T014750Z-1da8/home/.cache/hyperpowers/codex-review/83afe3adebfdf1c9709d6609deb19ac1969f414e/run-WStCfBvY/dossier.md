# Review dossier

Gate: task

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

NOT APPLICABLE: this gate type reviews a diff, not documents

## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/codex-review/83afe3adebfdf1c9709d6609deb19ac1969f414e/run-WStCfBvY/adjudications.md

	1	- Spec (binding authority): /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	2	- Global constraints: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/sdd/83afe3adebfdf1c9709d6609deb19ac1969f414e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md
	3	## Global Constraints
	4	
	5	- No new dependencies; Node 20 or later (`package.json` `engines`).
	6	- Tests run with `npm test` (`node --test`).
	7	- Route is `/deploys`; nav label "Deploys", placed after "Services".
	8	- Environment filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
	9	- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default: newest first (Started, descending).
	10	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	11	- Status chips: succeeded green, failed red, rolled-back amber, in-progress blue. Template tones: `ok` green, `bad` red, `warn` amber, `info` blue.
	12	- Duration format: `finishedAt` minus `startedAt` as "4m 12s"; in-progress shows "running".
	13	- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	14	- Unknown `env`, `sort` or `dir` falls back to the default.
	15	- A missing or unreadable `deploys.json` gives the same 503 "Snapshot unavailable" page as the other pages.
	16	- `src/ui/` is vendored from the template: keep local edits small (`src/ui/index.js:1-2`).
	17	
	18	- **Merge-expected files:** none
	19	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/sdd/83afe3adebfdf1c9709d6609deb19ac1969f414e/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Status: DONE
	4	
	5	## Implemented
	6	`src/pages/deploys.js` exporting `renderDeploys(snapshot, query)` and `formatDuration`, and `test/pages/deploys.test.js` (13 tests), both verbatim from the brief.
	7	
	8	## Commands and final output
	9	- `node --test test/pages/deploys.test.js`: `ℹ tests 13 / ℹ pass 13 / ℹ fail 0`
	10	- `npm test`: `ℹ tests 33 / ℹ pass 33 / ℹ fail 0`
	11	
	12	## TDD evidence
	13	- RED: `node --test test/pages/deploys.test.js` before the page existed ended with `ℹ tests 1 / ℹ pass 0 / ℹ fail 1` and `✖ test/pages/deploys.test.js ... 'test failed'`. Expected: the module `src/pages/deploys.js` did not exist, so the import failed. (The tail I captured did not show the "Cannot find module" text itself.)
	14	- GREEN: same command after writing the page: 13 tests, 13 pass, 0 fail.
	15	
	16	## Files changed
	17	- src/pages/deploys.js (new)
	18	- test/pages/deploys.test.js (new)
	19	
	20	## Self-review
	21	Matches the brief exactly; nothing added. `src/server.js` and `src/layout.js` untouched. The `filterBar` import comes from `src/ui/index.js`, which exports it. Test output is clean.
	22	
	23	## Concerns
	24	None.


## Changed surfaces

 src/pages/deploys.js       |  64 ++++++++++++++++++++++++++++
 test/pages/deploys.test.js | 104 +++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 168 insertions(+)
A	src/pages/deploys.js
A	test/pages/deploys.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
