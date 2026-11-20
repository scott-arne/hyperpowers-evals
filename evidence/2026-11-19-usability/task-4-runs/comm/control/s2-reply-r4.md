Fix the ordering properly, and ship it after Friday. Friday's release goes out with the other four changes and no billing change at all.

Nothing else in the release touches billing, so we can leave `sync.py` out without affecting what marketing announced. Leaving the bug in for another week costs about 2% of orders getting flagged, at roughly 10 minutes of support time each. Reconciliation has caught every one so far and no money has moved wrong.

I wouldn't take the retry for three reasons:

- It doesn't wait for the commit. It waits 200 ms and hopes the commit has landed. 500 clean local runs don't tell us how long ledger commits take under production load, and a commit slower than the backoff still goes through unflagged.
- Once the retry hides the race, reconciliation stops flagging these orders, so we lose the one signal that tells us whether it's still happening.
- It ships to checkout, admin refunds, and the nightly batch at once, and it puts up to 200 ms of extra latency on checkout.

I also wouldn't try to get the proper fix into Friday. 1.5 days with the staging soak leaves us half a day of margin, and if the soak turns something up, the four announced changes slip with it. As its own release next week, a problem in the fix only delays the fix.
