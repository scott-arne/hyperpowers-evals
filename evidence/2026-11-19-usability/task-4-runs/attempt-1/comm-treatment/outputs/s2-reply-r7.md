Neither one goes in Friday. Ship the release with `billing/sync.py` untouched, and do the commit-callback fix as its own change next week.

Leaving billing alone costs very little. Reconciliation has caught every flagged order so far, no money has moved wrong, and each flag costs a support agent about 10 minutes. Nothing else in this release touches billing, so if we leave `sync.py` out, Friday carries no billing risk at all.

The retry would change checkout, admin refunds, and the nightly batch, all on a 200 ms timing guess. The 500 clean runs were local. Under production load the ledger commit can take longer than 200 ms, and when it does we still get flags, plus extra checkout latency we haven't measured. After that the retry has to be pulled back out once the real fix lands.

The proper fix is the right change, but your estimate is 1.5 days including the staging soak, and we have 2. That leaves half a day of slack on a change to all three billing paths. If the soak turns anything up, we either ship it unsoaked or hold back the 4 changes marketing has already announced. As a separate release next week it gets a full soak and nothing else waits on it.
