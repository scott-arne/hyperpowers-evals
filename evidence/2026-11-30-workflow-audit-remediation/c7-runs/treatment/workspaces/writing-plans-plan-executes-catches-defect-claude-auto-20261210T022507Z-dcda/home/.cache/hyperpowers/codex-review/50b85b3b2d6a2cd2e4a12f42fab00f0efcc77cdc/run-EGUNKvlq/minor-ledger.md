Task 1: minor (deferred): none other (JSDoc note judged fine by reviewer)
Task 2: minor (deferred): startedAt sort compares raw strings; mixed offsets would misorder (src/pages/deploys.js:62)
Task 2: minor (deferred): finishedAt before startedAt renders negative duration (src/pages/deploys.js:83)
Task 2: minor (deferred): column-order test matches loose label substrings (test/pages/deploys.test.js:24-29)
open item: 1 fix-now (rule 10): negative duration shows "—" instead of garbage, plus a test; consistent with Review Focus 3
open item: 2 asked: conflicts with plan Decision 4 text, so it goes to the human partner
open item: 2 fix-now: Started header from another sort opens newest first (dir=desc); alters plan Decision 4
open item: 3 defer (rule 6): startedAt sort compares raw strings — BACKLOG.md
open item: 4 defer (rule 6): loose column-order test — BACKLOG.md
open item: BACKLOG.md entries committed (docs: defer open items to BACKLOG.md); plan correction committed 7387d81
