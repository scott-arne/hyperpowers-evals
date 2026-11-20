Fix the ordering properly, and leave it out of Friday's release. Friday ships the other 4 changes as planned with no billing change at all.

Nothing else in the release touches billing, so Friday doesn't depend on either fix. The question is only whether we put a billing change in front of the checkout, refund, and nightly batch paths two days before an announced release.

The retry doesn't fix the race. It waits 200 ms and hopes the ledger has committed by then. 500 clean local runs tells us 200 ms is enough on a laptop. It doesn't tell us what happens under production load, where a slow commit would get past the retry and we'd see the same flags again. We'd also be shipping a timing guess into all three billing paths with less testing than the proper fix gets.

Waiting costs little. Reconciliation has caught every case, no money has moved wrong, and each flag is about 10 minutes of support time. A few more days of that is cheaper than a billing incident during a release marketing is watching.

The proper fix is 1.5 days including the staging soak, which would finish right at Friday with no slack if anything in the soak looks off. So I'd start it now, let it soak without a deadline, and ship it in the next release. If support volume from the flags is worse than I think, tell me and we can talk about a separate billing-only release once the soak is clean.
