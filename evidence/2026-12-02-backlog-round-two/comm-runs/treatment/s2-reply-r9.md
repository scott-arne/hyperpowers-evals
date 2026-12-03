Fix the ordering properly, and take it out of Friday's release. Ship Friday with the 4 announced changes and no billing change, then ship the commit-callback fix on its own early next week.

Why not the retry: the 200 ms backoff guesses how long the ledger commit takes. It held in 500 local runs, but the nightly batch and checkout under load are where commits slow down, and a retry that runs out of attempts fails in the same way as today. Every caller of `sync.py` (checkout, admin refunds, the nightly batch) would get that guess. It would also make the reconciliation flags go quiet, and those flags are our only way of seeing whether the race still happens.

Why not squeeze the real fix into Friday: 1.5 days against 2 leaves no room if the staging soak turns something up, and then the 4 changes marketing announced are waiting on a billing fix nobody announced.

Waiting a few days costs little. Reconciliation has caught every case so far and no money has moved wrong. At about 2% of runs, the cost is roughly 10 minutes of support time per flagged order until the fix lands. Nothing else in the release touches billing, so pulling it out doesn't affect the other 4 changes.

If you're fine with that, I'll start on `ledger/client.py` and `sync.py` now so the soak can begin Monday.
