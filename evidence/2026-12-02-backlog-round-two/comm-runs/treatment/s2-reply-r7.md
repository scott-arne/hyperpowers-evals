My call is to fix the ordering properly, but in the release after Friday. Friday ships the 4 announced changes with no billing change at all.

Why not the retry: a 200 ms backoff only works while the ledger commits in under 200 ms. 500 local runs tell us that holds on a laptop. They don't tell us it holds for the nightly batch or under checkout load in prod. And when it fails, the order gets flagged exactly as it does now, so the retry adds a timing change to checkout, refunds and the batch without guaranteeing anything. It also makes the race harder to measure, and we'd need that measurement to confirm the real fix worked.

Why not the proper fix by Friday: 1.5 days with the soak against 2 days on the calendar leaves almost no margin. If the soak turns up anything, the choice becomes pulling the fix or holding the 4 changes marketing has announced. Today those 4 changes have nothing to do with billing, and I'd keep it that way.

Waiting a week is cheap. Reconciliation has caught every case, no money has moved wrong, and the cost is about 10 minutes of support time per flagged order. If 2% of our order volume turns out to be more support load than that team can absorb for a week, that's the one case where I'd ship the retry as a stopgap, and I'd remove it when the callback fix lands.
