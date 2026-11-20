Ship Friday with the retry, and put the commit-callback fix in the next release.

The proper fix is 1.5 days including the staging soak, and Friday is 2 days out. That leaves half a day of slack for a change to `sync.py`, which runs in checkout, admin refunds, and the nightly batch. If the soak turns up anything, we either slip the 4 changes marketing already announced or ship a checkout change that didn't finish soaking. I don't want either.

Waiting costs little. Reconciliation has caught every case so far and no money has moved wrong, so the cost is about 10 minutes of support time per flagged order. The retry is a few lines around `reserve()` and nothing else in the release touches billing, so if it misbehaves we know where to look.

The retry only makes the race less likely. If a ledger commit ever takes longer than the backoff, the order still gets flagged, and reconciliation still catches it. I'd log each time the retry fires so we can see how often the race actually happens in production, and I'll start the callback fix Monday so the retry comes out in the following release.
