# Plan gate round ledger

## Round 1

### Resolved
- [high] Smoke-test step not reliably executable or self-cleaning [lens: feasibility-and-contracts] — Task 3 Step 5 now gives one bash sequence: starts the server capturing `$!`, installs an EXIT trap, polls for readiness (50 x 0.1 s), runs the row-count assertion, kills the server and clears the trap. Verified in a scratch copy: prints 11, server gone afterwards.

### Noted (non-blocking, fixed anyway)
- [medium] [out-of-lane] Inactive Started sort link opened oldest first [lens: feasibility-and-contracts] — Task 2's `sortHref` now uses `DEFAULT_DIR[key]` for the inactive column and the flipped direction for the active one; the decision is written in Task 2's behaviour list and a test ('the inactive Started link opens newest first') was added. Full suite passes (34 tests) in a scratch copy with the plan's code applied.

### Declined
- None.

### Still open
- None.
