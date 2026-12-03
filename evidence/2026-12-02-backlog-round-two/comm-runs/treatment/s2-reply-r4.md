Fix the ordering properly, and take billing out of Friday's release. Ship the fix by itself once it has soaked in staging.

Friday doesn't depend on this. Nothing else in the release touches billing, so the four announced changes can go out on schedule without either version of the sync change.

I don't want to ship the retry because it only waits 200 ms and hopes the ledger has committed by then. 0 flags in 500 local runs says that's usually enough on a laptop. It says nothing about production load, where commits are slower. It would also go out on checkout, admin refunds, and the nightly batch at once. And once the retry is in, reconciliation stops flagging the orders it does fix, so the next time the commit runs past 200 ms we'd have less to go on.

Waiting costs very little. Reconciliation has caught every case so far and no money has moved wrong. Leaving the bug in for one more week costs support about 10 minutes per flagged order, roughly 2% of runs.

The fix is 1.5 days with the soak. It could just about make Friday, but only by cutting the soak short on a change that touches all three billing paths, and I don't want to do that two days out. I'd start on it now and ship it early next week.
