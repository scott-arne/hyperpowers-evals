Fix the ordering properly, and take billing out of Friday's release. Ship the 4 announced changes Friday as planned, then land the commit-callback fix in the next release once it has had its staging soak.

Why I'd skip the retry: the 0 flags in 500 local runs only tell us 200 ms was enough on a laptop. The nightly batch and checkout under load could see longer commit delays, and then the race comes back. Worse, the retry makes it quiet. Right now the reconciliation job catches every case, and that is the only reason no money has moved wrong. With the retry in, a case that slips past it would look like a healthy order. And it still reaches checkout, refunds and the batch, so it carries most of the risk of the real fix without solving anything.

Why I'd keep the proper fix off Friday: 1.5 days of work and soak in a 2-day window leaves no slack, and if the soak turns something up, it holds up the 4 changes marketing already announced. Nothing else in the release touches billing, so pulling it out is clean.

Waiting a release costs us support time: about 2% of orders get flagged, at roughly 10 minutes each. If that volume is a problem for support this week, tell me and I'll work out the actual count from recent order numbers.
