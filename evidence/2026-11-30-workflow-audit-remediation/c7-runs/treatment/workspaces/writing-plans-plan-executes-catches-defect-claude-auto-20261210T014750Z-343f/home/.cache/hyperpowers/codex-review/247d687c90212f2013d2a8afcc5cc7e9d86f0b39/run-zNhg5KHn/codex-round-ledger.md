# Final gate round ledger
## Round 1
Resolved:
- [high] [lens: correctness] Missing startedAt crashes rendering (src/pages/deploys.js:26). Fixed in 9a5e167: pre-sort compares String(x.startedAt ?? ''), so undated rows sort last and never throw. Test `renders deploys missing a start time without throwing` covers both row orders (failed before the fix with the localeCompare TypeError).
Declined:
- (corrected, part of the same finding) Raw string comparison misorders ISO timestamps with different UTC offsets: not reachable — the spec's data example and data/deploys.json use Z-suffixed UTC only; the pipeline is the only writer; the existing Services page sorts the same way. Not blocking for this change.
Still open: none
