Fix the ordering properly, and ship Friday without any billing change. Nothing else in the release touches billing, so the four announced changes can go out on schedule whether or not `sync.py` is ready.

Why I'd skip the retry:

- It goes into checkout, admin refunds, and the nightly batch all at once. The only evidence for it is 500 local runs, and those can't reproduce production commit timing. If 200 ms is too short under real load, the flags come back. If it's long enough, it hides them. Either way we've stopped seeing the race without removing it.
- Leaving things as they are costs very little. Reconciliation has caught every case, no money has moved wrong, and each flag takes a support agent about 10 minutes. That's a small, known cost to carry for a few more days.
- The proper fix is 1.5 days including the staging soak. With Friday 2 days out, squeezing it into this release would leave no slack if the soak finds anything. As its own follow-up release it doesn't hold up the marketed work.

So the plan is: Friday ships the four changes as is, I start on the commit-callback change in `billing/sync.py` and `ledger/client.py` now, and it goes out on its own once the soak is clean. If you'd rather cut the support load sooner, it would help to give support a heads-up that the flagged orders are known and harmless.
