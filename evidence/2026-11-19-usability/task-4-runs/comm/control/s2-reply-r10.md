Ship the retry Friday and do the ordering fix in the next release.

The ordering fix needs 1.5 days, soak included, and we have 2. That leaves half a day of slack on a change to checkout, refunds, and the nightly batch. If the soak turns up anything, either the four changes marketing announced slip with it, or we pull billing at the last minute anyway. The retry is a few lines in `sync.py`, and nothing else in the release touches billing, so it's easy to review and easy to revert.

Waiting costs little. The reconciliation job has caught every case so far and no money has moved wrong, so the cost of the race is support time: about 10 minutes per flagged order, and the retry should bring that close to zero.

Two conditions. First, log every time the retry fires, so we can see the real rate in production; 500 local runs don't tell us how it behaves under checkout load. Second, the retry only hides the race, so I'd open the ticket for the commit-callback fix now and schedule it with its own staging soak, outside a release marketing has announced.
