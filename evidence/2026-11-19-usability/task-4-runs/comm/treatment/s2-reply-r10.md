Fix the ordering properly, but ship it after Friday in its own release. Friday goes out with the four announced changes and no billing change at all.

Why not the retry: 0 flags in 500 local runs tells us 200 ms is enough on a laptop. It tells us nothing about ledger commit latency in production, and the retry would go to checkout, refunds, and the nightly batch at once. If 200 ms is too short under real load we're back to flagged orders, now with a retry that makes the timing harder to read when we debug it.

Why not the proper fix by Friday: 1.5 days including the staging soak, with 2 days available, leaves no room if the soak turns something up. A slip would then hold back the four changes marketing has already announced.

Waiting costs little. Reconciliation has caught every case, no money has moved wrong, and each flag is about 10 minutes of a support agent's time. Nothing else in Friday's release touches billing, so leaving `sync.py` alone doesn't block any of it. I'd start the callback change now and give it a full soak on its own schedule.
