Fix the ordering properly, and ship it on its own next week. Friday's release goes out with neither change.

The retry doesn't fix anything. `reserve()` still runs before the ledger commits; it just tries again 200 ms later. 0 flags in 500 local runs says 200 ms covered the gap on a laptop. It says nothing about the nightly batch or checkout under real load, where the commit can take longer. When it does, the order gets flagged anyway. And if the retry does work most of the time, the reconciliation job sees fewer cases, and that job is the only thing that has caught this so far.

The proper fix is 1.5 days including the staging soak, and Friday is 2 days out. That leaves no slack. If the soak turns up anything, we either hold back 4 changes marketing has announced or ship a billing change that didn't finish soaking into checkout, refunds, and the nightly batch at once.

We don't have to tie them together. Nothing else in the release touches billing, so leaving `sync.py` alone doesn't affect Friday. Waiting a few more days costs about 10 minutes of support time per flagged order, and no money has moved wrong. I'd start the callback change now, soak it properly, and ship it early next week.
