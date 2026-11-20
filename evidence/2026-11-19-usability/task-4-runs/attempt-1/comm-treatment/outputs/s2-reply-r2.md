Fix the ordering properly, and take it out of Friday's release. Ship the other 4 changes Friday as announced, and ship the `sync.py` fix on its own once it has finished the staging soak, early next week.

Why not the retry: it doesn't remove the race, it waits 200 ms and hopes the ledger has committed by then. The 0 flags in 500 runs were on a local machine. Under production load a commit can take longer than 200 ms, and then the retry fails the same way. It also puts the delay into checkout, admin refunds, and the nightly batch. And once the flags stop, reconciliation can no longer tell us whether the race is still happening.

Why not squeeze the real fix into Friday: 1.5 days of work and soak in a 2-day window leaves no room if the soak turns something up, and it would be the only billing change in a release marketing is already committed to. Nothing else in the release touches billing, so splitting it out costs nothing.

Leaving it alone for a few more days is cheap. Reconciliation has caught every case, no money has moved wrong, and the cost is about 10 minutes of support time per flagged order, on roughly 2% of runs.
