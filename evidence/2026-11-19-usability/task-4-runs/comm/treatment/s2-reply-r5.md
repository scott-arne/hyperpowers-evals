Ship the retry Friday, and do the commit-callback fix next week as its own release.

The proper fix is 1.5 days including the staging soak, and we have 2. That leaves half a day of slack, and if the soak turns anything up, the fix would hold back the 4 changes marketing has already announced. The retry carries little risk by comparison: if it doesn't cover every case, the reconciliation job still flags the order the way it does today. That job has caught every case so far and no money has moved wrong, so the worst outcome is a support agent spending 10 minutes on an order.

Two caveats. The 0 flags in 500 runs were local, so production load may still produce some, and the 200 ms backoff adds latency to checkout, refunds, and the nightly batch whenever it fires (about 2% of calls). Neither changes the call, but the reconciliation flag count after Friday is what will tell us whether the retry is working.

Nothing else in the release touches billing, so the real fix can go out on its own next week without waiting for another release, and the retry comes out in the same change. I'd open the ticket for it now so the retry doesn't become the permanent fix.
