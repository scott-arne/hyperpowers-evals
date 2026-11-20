Fix the ordering properly, and leave both changes out of Friday's release. Ship the four announced changes Friday as they are, then send the commit-callback fix in the next release once it has had its staging soak.

Why not the retry: `reserve()` is reading a row the ledger hasn't committed yet, and a 200 ms backoff only works when the commit lands inside 200 ms. On a slow ledger day it fails again, and by then we've stopped looking. Our only evidence it works is 500 local runs, and it would go straight into checkout, admin refunds, and the nightly batch with no staging time. It also adds up to 200 ms to checkout every time it fires.

Why not cram the proper fix in: it's 1.5 days including the soak, and Friday is 2 days out. That leaves half a day of slack on a billing change riding with a release marketing has announced. If the soak turns up anything, we either slip the announced changes or ship billing code we haven't finished testing.

Why waiting is fine: the reconciliation job has caught every case so far and no money has moved wrong. Until the fix ships, the cost is about 10 minutes of support time for each flagged order, roughly 2% of runs. Nothing else in Friday's release touches billing, so leaving `sync.py` alone there doesn't block anything.

If support says the flag volume is hurting them more than I'm assuming, that's the one thing that would change my answer.
