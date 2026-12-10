# Final gate adjudications

No task skipped its per-task Codex gate (no tier-skips).
Plan correction 7c16b19 replaced a Task 3 test assertion that the data made impossible; no spec decision changed.
All per-task reviews and Codex gates approved.

## Minor ledger and rulings
Task 1: minor (deferred): new filterBar test does not assert hidden input order
Task 2: minor (deferred): formatDuration yields negative/NaN for finishedAt < startedAt or bad dates (trusted snapshot)
Final: ruling: wrong-shape snapshot throws unhandled — stands: pre-existing server-wide behaviour, spec covers missing/unreadable only
Final: ruling: non-in-progress deploy with finishedAt null shows running — stands: spec data contract excludes it
Final: ruling: raw ISO timestamps — stands: spec sets no format, matches Overview
Final: ruling: string sort of startedAt with mixed formats — stands: pipeline writes one Z format
Final: ruling: durations >= 1h shown as minutes — stands: spec asks minutes and seconds
Final: ruling: service sort ties keep snapshot order — stands: stable sort, expected
open item listed: 1: filterBar test does not assert hidden-input order (Task 1 deferred minor)
open item listed: 2: formatDuration renders "-2m -30s"/"NaNm NaNs" for finishedAt < startedAt or unparseable dates (Task 2 deferred minor, final Minor 1)
open item: 1 fix-now (rule 6): filterBar test does not assert hidden-input order (Minors bucket answered fix)
open item: 2 fix-now (rule 6): formatDuration negative/NaN output -> show "—" (Minors bucket answered fix)
