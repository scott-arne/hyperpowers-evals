Ship the retry Friday, and do the ordering fix next week as its own release.

The proper fix needs 1.5 days, including the staging soak, and we have 2. That leaves half a day for anything that goes wrong. It also changes `billing/sync.py`, which checkout, admin refunds and the nightly batch all call. If the soak turns something up on Thursday, either the 4 announced changes slip or we ship a billing change that hasn't finished soaking. Neither is worth it for this bug.

Waiting a week costs little. The reconciliation job has caught every bad order so far and no money has moved wrong, so the worst case is a few more flagged orders at about 10 minutes of support time each. Nothing else in the release touches billing, so the retry is the only billing change going out Friday, and that keeps it easy to watch.

The retry has a limit we should keep in mind. It works because 200 ms is usually long enough for the ledger to commit, and 500 local runs don't show us production load. If commits get slower under real traffic, some orders will get flagged again. Reconciliation will still catch them, but it means the retry is a stopgap. I'd open the ticket for the commit-callback fix now and remove the retry in the same change, so the retry doesn't stay in after the fix that replaces it.
