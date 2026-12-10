# Plan gate round ledger

## Round 1
Resolved:
- [high] [lens: feasibility-and-contracts] Unknown sort with valid direction does not fall back to default order. Fixed in plan Task 2 "Decisions": sort+dir are normalised as one pair; unknown sort resets to {startedAt, desc}. Added test `an unknown sort resets the direction too` ({sort:'author', dir:'asc'} → newest first, hidden inputs startedAt/desc).
Minor (fixed outside the loop, trivial):
- [medium] In-progress with non-null finishedAt untested. Added test `an in-progress deploy shows running even with a finish time`.
Declined: none
Still open: none
Algorithm locked: sort and direction normalised as one coupled pair (was independent whitelists) — accepted Codex suggestion, matches spec default.
Algorithm locked: pre-sort by Started desc then stable Service sort — assessed appropriate, no alternative suggested
Algorithm locked: linear environment filtering — assessed appropriate, no alternative suggested
Algorithm locked: whole-second floor duration — assessed appropriate, no alternative suggested
