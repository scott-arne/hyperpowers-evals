Fix the ordering properly, and leave the billing change out of Friday's release. The 4 announced changes ship Friday, and the `sync.py` fix ships next week after its staging soak.

Nothing else in the release touches billing, so we can split it out. Friday doesn't depend on this.

I'd skip the retry. It goes into checkout, admin refunds, and the nightly batch all at once, and the only evidence for it is 500 local runs. If the ledger commit takes longer than 200 ms under real load (the nightly batch is the likeliest place), the race comes back. We also lose the clean flag we have now, because some orders will pass after a retry and others won't.

Waiting costs very little. Reconciliation has caught every case, no money has moved wrong, and each flag is about 10 minutes of a support agent's time at roughly 2% of runs. Squeezing the 1.5-day fix in before Friday would leave no slack for the soak, and the soak is the step that tells us the fix works on all three paths.

If support wants it, I can send them a note that flagged orders will keep appearing until next week's billing release.
