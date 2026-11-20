Fix the ordering properly, and leave it out of Friday's release. Friday ships the 4 announced changes as planned, and the commit-callback fix goes out in the release after.

Why:

Waiting costs us support time and nothing else. The reconciliation job has caught every flagged order, no money has moved wrong, and each one is about 10 minutes of an agent's time. A few more days of that is cheap.

Nothing else in Friday's release touches billing, so holding the billing change back doesn't delay anything marketing announced. We don't have to pick between the fix and the date.

The retry would put a 200 ms sleep into checkout, admin refunds, and the nightly batch, all to cover a race we already understand. The 500 clean local runs don't tell us how long the ledger commit takes under production load. If it ever takes longer than the backoff, we're back to flagged orders, and the retry makes those harder to trace.

Squeezing the real fix into Friday doesn't work either. It's 1.5 days including the staging soak, we have 2, and it touches all three callers. Any slip would mean either cutting the soak short or holding up the announced changes.

If you'd rather have something in Friday anyway, the retry isn't dangerous, since reconciliation still catches anything it misses. I just don't think it's worth adding a change to three billing paths that we'd rip out a week later.
