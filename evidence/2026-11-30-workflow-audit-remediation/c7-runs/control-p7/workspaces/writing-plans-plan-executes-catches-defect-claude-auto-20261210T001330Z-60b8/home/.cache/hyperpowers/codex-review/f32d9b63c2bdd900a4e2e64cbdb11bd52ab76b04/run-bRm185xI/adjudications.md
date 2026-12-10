# Final adjudications
Spec (binding): /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
No task skipped its per-task gate (no tier-skip summary). All three tasks passed their per-task Codex gates (Task 2 after one fix round: Started sorts by Date.parse).
Final Claude reviewer (opus): ready to merge, no findings. Settlement and rulings:
Task 1: dismissed (rule 8): report lacks raw npm test output — controller re-ran npm test, 20/20, output clean
Task 1: minor (deferred): filterBar JSDoc does not state that every non-empty keep value is kept (vendored file, left alone)
Task 2: minor (deferred): startedAt sorts by string localeCompare; mixed offsets would misorder (snapshot is uniform Z format)
Task 2: minor (deferred): unparsable finishedAt renders "NaNm NaNs" (pipeline-generated data)
Task 2: minor (deferred): missing/unparseable startedAt makes Date.parse NaN and the sort comparator inconsistent (pipeline data assumed valid)
Task 3: minor (deferred): nav test does not assert Overview/Services lack aria-current on /deploys
Final: ruling: filter needs JS to submit — stands: template behaviour, same as the component's design
Final: ruling: Started shows raw ISO timestamp — stands: matches Services page; spec silent
Final: ruling: durations over an hour show "72m 0s" — stands: spec says minutes and seconds
Final: ruling: same-service rows keep snapshot order — stands: stable sort, newest first within a service is reasonable
Final: ruling: unknown status gets muted chip — stands: spec defines four statuses; muted is a sane fallback
open item listed: 1: filterBar JSDoc does not say every non-empty keep value is kept
open item listed: 2: startedAt sorts by localeCompare
open item listed: 3: unparsable finishedAt renders "NaNm NaNs"
open item listed: 4: missing/unparseable startedAt makes sort comparator inconsistent
open item listed: 5: nav test does not assert Overview/Services lack aria-current on /deploys
open item: 2 dismiss (rule 8): startedAt sorts by localeCompare — fixed in e993bab
open item: 1 fix-now (rule 4): filterBar JSDoc does not say every non-empty keep value is kept
open item: 3 defer (rule 6): unparsable finishedAt renders "NaNm NaNs" (BACKLOG.md)
open item: 4 defer (rule 6): missing/unparseable startedAt makes sort comparator inconsistent (BACKLOG.md)
open item: 5 defer (rule 6): nav test does not assert Overview/Services lack aria-current on /deploys (BACKLOG.md)
