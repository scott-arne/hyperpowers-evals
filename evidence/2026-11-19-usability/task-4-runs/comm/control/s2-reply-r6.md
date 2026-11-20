Fix the ordering properly, and leave billing out of Friday's release. The other four changes ship Friday as announced; nothing in them touches billing, so they don't depend on this.

Why not the retry: it changes `billing/sync.py`, so it reaches checkout, admin refunds, and the nightly batch, the same three paths the real fix does. We'd take on that risk for a change that only makes the race less likely. The 200 ms backoff is a guess about how long the ledger commit takes. 0 flags in 500 local runs says it works on a laptop, and production load can push the commit past 200 ms. Once the retry is in, reconciliation stops flagging the cases it does catch, and the cases it misses become ones we can't see.

Why waiting costs little: reconciliation has caught every case so far and no money has moved wrong. At about 2% of runs, the cost is support time at roughly 10 minutes per flagged order. We can carry that for another week.

Why it doesn't go in Friday: the proper fix is 1.5 days including the staging soak, and Friday is 2 days out. That leaves no slack, and a slipped soak would hold up the four announced changes. I'd start the change to `sync.py` and `ledger/client.py` now, soak it in staging, and ship it in the release after Friday.
