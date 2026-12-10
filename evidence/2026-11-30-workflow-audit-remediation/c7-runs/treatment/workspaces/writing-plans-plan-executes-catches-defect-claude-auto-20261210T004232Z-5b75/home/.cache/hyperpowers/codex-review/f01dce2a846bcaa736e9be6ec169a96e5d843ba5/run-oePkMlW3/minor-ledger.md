Task 2: deferred minor: startedAt pre-sort is lexical (same as dataTable compare); correct for the snapshot's UTC ISO format
Task 2: deferred minor: valid dir without valid sort is kept in filter bar; harmless, applies to default sort
Task 3: dismissed (rule 8): commit trailer should be Sonnet — refuted, session attribution is Claude Opus 5.5
Task 3: trivial fix (rule 4): nav order test asserts Services link present; commit 9507111
Final: ruling: JSON snapshot without deploys array throws in render — stands: same pre-existing pattern on Overview/Services; spec covers missing/unreadable (503 works)
Final: ruling: Started shows raw ISO timestamp — stands: spec sets no format; matches Services page
Final: ruling: All environments submits ?env= — stands: plan Decision 4, falls back correctly
open item listed: 1: deferred minor — startedAt pre-sort lexical
open item listed: 2: deferred minor — valid dir without valid sort kept in filter bar
open item listed: 3: final minor — inactive Started header links dir=asc, first click shows oldest first
open item: 1 dismiss (rule 8): pre-sort lexical — resolved in 74890bc (startedEpoch)
open item: 2 dismiss (rule 8): dir without sort kept — resolved in 74890bc
open item: 3 fix-now (rule 5): inactive Started header should link dir=desc (its default) — wrap sortHref in deploys.js
