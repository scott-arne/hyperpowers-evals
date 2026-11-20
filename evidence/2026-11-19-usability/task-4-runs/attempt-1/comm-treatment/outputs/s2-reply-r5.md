Fix the ordering properly, and ship Friday without either billing change. Nothing else in the release touches billing, so the four announced changes can go out on schedule while the commit-callback fix lands in its own release once it has had its staging soak.

Leaving the bug in for a few more days is cheap. Reconciliation has caught every case so far, no money has moved wrong, and each flag costs a support agent about 10 minutes.

The retry costs more than it looks. It goes into checkout, admin refunds, and the nightly batch all at once, and it adds up to 200 ms to checkout whenever it fires. The 500 clean runs were local. Under production load the commit can lag more than 200 ms, and then a retry that only hides the race can still fail. It also makes those orders harder to spot, because reconciliation stops flagging the cases the retry happens to cover, and we'd still owe the real fix afterward.

If you'd rather not run two releases, the alternative is to slip Friday by a day or two and ship everything together with the proper fix. I'd still split them, since the marketing date matters and billing doesn't need to ride along.
