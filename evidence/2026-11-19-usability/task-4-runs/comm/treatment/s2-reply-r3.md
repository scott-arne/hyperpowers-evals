My call: ship the retry on Friday, then land the commit-callback fix early next week as its own release.

The proper fix is 1.5 days including the staging soak, and we have 2 days. That leaves no room if the soak turns anything up, and it would put a change to checkout, admin refunds, and the nightly batch into the release with the four changes marketing has announced. If it slips, all four slip with it.

Waiting costs little. The reconciliation job has caught every flagged order so far, no money has moved wrong, and each flag costs a support agent about 10 minutes. A few more days at 2% is a small support bill.

The retry has one real weakness. 200 ms covers the commit delay we saw locally, and production commits under load may take longer, so some orders will still get flagged. Reconciliation still catches those. I'd add a log line each time the retry fires, so next week we know how often the race happens in production before we replace the retry with the callback.

Since nothing else in this release touches billing, shipping the callback fix separately next week also makes it easy to roll back on its own if it causes trouble.
