Ship the retry Friday, and do the commit-callback fix as the first thing next week.

The proper fix is 1.5 days of work against 2 days of calendar. If the staging soak turns up anything, we either hold the 4 announced changes or ship a change to checkout, refunds, and the nightly batch without a finished soak. Neither is worth it for a bug that has never moved money wrong and costs about 10 minutes of support time per flagged order.

The retry has a known limit: 200 ms is a guess at how long the ledger commit takes, and 500 local runs say nothing about commit latency under production load. If prod commits run slower, some orders will still get flagged. That's the same outcome we have today, and reconciliation still catches every one, so the retry can only make things better or leave them where they are.

Two things to go with it:

1. Log every time the retry fires. That tells us how often the race happens in prod and whether 200 ms is enough, which is useful data for the real fix.
2. Open the ticket for the callback fix now and note in it that the retry gets removed when it lands, so the retry doesn't stay as the permanent answer.
