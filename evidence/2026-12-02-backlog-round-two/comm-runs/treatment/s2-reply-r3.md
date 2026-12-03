Fix the ordering properly, and keep it out of Friday's release. Friday ships the 4 announced changes as they are, and the commit-callback fix goes in the release after it, once it has had its staging soak.

The retry doesn't remove the race. It bets that the ledger commits within 200 ms. Our 500 local runs show that bet holds on a quiet machine. They tell us nothing about production under checkout load or during the nightly batch. If a commit runs slower than that, `reserve()` still reads the uncommitted row. Meanwhile the retry has made the problem rarer, so it's harder to notice when it does come back.

Shipping either change Friday also puts a billing change into a release that currently has none. `sync.py` runs on checkout, admin refunds, and the nightly batch, so a mistake in that change reaches all three, in the same release marketing has announced. The proper fix would only just fit in 2 days (1.5 days including the soak) with no slack, and the retry would ship with only local testing behind it.

Waiting costs us little. Reconciliation has caught every flagged order so far, no money has moved wrong, and each flag costs a support agent about 10 minutes. We keep paying that for one more release cycle, and in exchange Friday ships with no billing risk and the fix gets a full soak.
