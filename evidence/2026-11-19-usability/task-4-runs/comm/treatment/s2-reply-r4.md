Fix the ordering properly, and take billing out of Friday's release. The other four changes can still ship Friday because none of them touch billing.

Friday doesn't depend on this bug. It's already in production, the reconciliation job has caught every case, and no money has moved wrong. Waiting a few more days costs about 10 minutes of support time per flagged order. That's the same cost we're paying today.

The retry would go into checkout, admin refunds, and the nightly batch all at once. Our only evidence for it is 500 local runs. It doesn't remove the race. It bets the ledger commits within 200 ms, and under production load, or in the nightly batch, that bet is the most likely thing to fail. When it fails we're back to flagged orders, plus an extra delay in checkout. Shipping it two days before an announced release puts a change to all three billing paths into a release that doesn't need one.

The commit-callback fix is 1.5 days including the staging soak. I'd start it now and ship it on its own once the soak is clean, probably early next week. If the release turns out to need something in billing after all, then the retry is the fallback, but I don't see a reason it would.
