Fix the ordering properly, but leave it out of Friday's release. Ship Friday with the four announced changes and no billing change, and land the commit-callback fix early next week on its own.

Why not the retry: it changes `billing/sync.py`, so it reaches checkout, admin refunds, and the nightly batch two days before a release marketing has announced. The 200 ms backoff passed 500 local runs, but that tells us nothing about ledger commit latency under production load. If commits there sometimes take longer, the flags come back less often and look random, and the race is still in the code.

Why not the proper fix for Friday: 1.5 days including the staging soak leaves no slack before a 2-day deadline. If the soak finds anything, it holds up the other four changes.

Waiting costs little. The reconciliation job has caught every case, no money has moved wrong, and each flagged order is about 10 minutes of support time. Nothing else in the release touches billing, so dropping the billing change doesn't affect anything marketing announced.

One thing to do before Friday: tell support to expect the roughly 2% of orders that get flagged to keep coming in until next week.
