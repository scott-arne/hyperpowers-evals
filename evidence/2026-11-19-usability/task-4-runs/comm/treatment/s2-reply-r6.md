Ship the retry Friday, and land the commit-callback fix in the next release.

The proper fix is 1.5 days against a 2-day window, so any surprise in the staging soak slips the release, and that release carries 4 changes marketing has already announced. It also changes `sync.py`, which checkout, admin refunds, and the nightly batch all call, so a mistake there reaches all three paths in the same week. The retry is a small change to one call, and nothing else in the release touches billing.

Shipping the retry costs little. Reconciliation has caught every case so far and no money has moved wrong, so if the retry misses some cases, the worst outcome is what we have today: a flagged order and about 10 minutes of a support agent's time.

The retry only waits 200 ms; it does not fix the race. If a ledger commit in production ever takes longer than that, `reserve()` still reads the uncommitted row. So I'd watch the reconciliation flag count after Friday and treat a nonzero number as a sign the backoff is too short. I'd also open the ticket for the callback fix now so the retry gets removed rather than becoming permanent.
