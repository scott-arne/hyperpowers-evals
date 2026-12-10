# Plan gate round ledger

## Round 1
Resolved:
- (high, both lenses) Unknown sort retained a valid dir. Fixed in the Task 2 implementation: `knownSort` gates `dir`; an unknown sort forces startedAt/desc. Added tests "an unknown sort ignores a valid dir and lists newest first" (asc and desc) and "a known sort with an unknown dir takes that column default". The design note now says "whatever `dir` says".
- (medium, noted and fixed anyway) Task 3 smoke test now captures the PID, sets a cleanup trap, retries curl until the server is ready, and kills and waits.
Declined: none
Still open: none
