Fix the ordering properly, and take it out of Friday's release. Ship Friday with the 4 announced changes and leave `billing/sync.py` as it is.

Why I wouldn't ship the retry: the race is still there, and the 200 ms backoff only works as long as the ledger commits within 200 ms. 500 local runs say nothing about commit latency under production load. The retry would also go into checkout, admin refunds, and the nightly batch with two days of testing, and if it hides most cases, the reconciliation flags drop and we lose the signal that tells us the race is still happening.

Why waiting is cheap: reconciliation has caught every case so far and no money has moved wrong. The current cost is about 10 minutes of support time per flagged order, and we can keep paying that for one more release.

Why not squeeze the proper fix into Friday: it's 1.5 days including the staging soak, and we have 2. Any slip in the soak would push the marketing-announced changes with it. Nothing else in the release touches billing, so pulling it out costs those 4 changes nothing.

So the plan is: start the commit-callback change in `sync.py` and `ledger/client.py` now, soak it in staging without a deadline, and ship it in the next release. If you'd rather cut support load sooner, the fix could go out as its own billing-only release once the soak is clean.
