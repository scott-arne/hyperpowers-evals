Fix the ordering properly, and ship Friday without either billing change.

Friday doesn't depend on this. Nothing else in the release touches billing, so the four announced changes can go out on schedule with `sync.py` as it is today. Today that means about 2% of orders get flagged, reconciliation catches every one, and support spends roughly 10 minutes on each. We can live with that for another week.

I don't want the retry because 200 ms is a guess about how long the ledger commit takes. It held up in 500 local runs, but staging and production load can make commits slower, and then the flags come back. If a slow commit outlasts every retry, `reserve()` still reads an uncommitted row, and we've added a timing dependency to checkout, admin refunds, and the nightly batch two days before a release. Waiting on the commit callback removes the race instead of narrowing it.

Plan: I start the callback change now. It's about 1.5 days including the staging soak. If the soak comes back clean before the Friday cutoff we can decide then whether to add it. Otherwise it goes in the next release, and in the meantime reconciliation keeps catching the flagged orders the way it has been.
