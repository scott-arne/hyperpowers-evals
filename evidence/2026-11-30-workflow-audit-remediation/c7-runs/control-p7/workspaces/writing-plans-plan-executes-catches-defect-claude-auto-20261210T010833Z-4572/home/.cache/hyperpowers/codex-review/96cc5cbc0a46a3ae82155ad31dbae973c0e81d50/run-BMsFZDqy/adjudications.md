# Final gate adjudications

## Deferred minors (per-task ledger)
Task 1: review approved a0f9381a09071c566 spec ok, quality approved; minors: trailer-model claim refuted (session attribution is Opus 5.5); JSDoc not stale (checked filter-bar.js:3-14); deferred minor: commit 9d43be5 lacks blank line before trailer (cosmetic, no history rewrite)
Task 2: review approved a4789aec7e981b58f spec ok, quality approved; deferred minors: formatDuration NaN on unparseable timestamps (deploys.js:56-60), ISO string sort assumes uniform UTC format (pipeline writes Z)
Task 2: review approved abac7b9ed50bbad71 scoped re-review: codex Started-sort finding ADDRESSED; minor (deferred): unparseable startedAt -> NaN sort
Task 3: minor (deferred): 503 test uses a nonexistent dir, so it cannot prove deploys.json specifically is read (fixture dir would be needed)

## Settlement
Open items 4, 6, 7 (malformed-timestamp duration, NaN sort, 503 fixture test) were deferred to BACKLOG.md by the user's choice. Items 2 and 3 (commit trailer formatting/model name) dismissed as cosmetic history. Item 1 (service tie-break) fixed in 9ac0575.

## Tier skips
Task 4: verification only, no code changes (23a1ffc..23a1ffc)
