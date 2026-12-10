# Final adjudications

## Deferred minors and their settlement
Final: ruling: parsed-but-misshapen snapshot throws outside try/catch — stands: pre-existing server-wide behaviour shared by every page; pipeline writes the shape; out of this branch's scope
Final: ruling: Started shows raw ISO timestamp — stands: spec asks for no formatting; matches Overview
Final: ruling: durations over an hour render as "75m 3s" — stands: spec says minutes and seconds
Final: ruling: negative durations from clock skew — stands: no trigger in pipeline data
Final: ruling: docs/hyperpowers scaffolding commits — stands: workflow docs, not product code
open item listed: 1: commit 4a4ae4d has the Co-Authored-By trailer on its subject line (no blank line)
open item listed: 2: Started sort compares ISO strings, not instants (mixed offsets would mis-order)
open item listed: 3: default-order test fixture is already newest-first, so the test passes without sorting
open item listed: 4: Task 3 plan Step 5 HTTP smoke was replaced by an in-process check
open item: 1 fix-now (rule 4): reword 4a4ae4d message so the trailer is its own paragraph; no code change
open item: 3 fix-now (rule 10): shuffle the deploys test fixture so the default-order test exercises sorting
open item: 4 dismiss (rule 8): resolved — real HTTP smoke run at final review (200, 11 rows)
open item: 2 fix-now (rule 6): Minors bucket answered fix now — Started column value: d => Date.parse(d.startedAt)
late item: unparseable startedAt gives NaN in the Started sort comparator (re-review minor; unreachable with pipeline ISO data)

## Global constraints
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

