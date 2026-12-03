Ship the retry on Friday and do the commit-callback fix in the next release.

The proper fix is 1.5 days including the staging soak, and we have 2. That leaves half a day of margin for a change to `sync.py` and `ledger/client.py` that reaches checkout, admin refunds and the nightly batch. If the soak turns up anything, either we ship a half-soaked change to checkout or the fix slips and holds up the 4 changes marketing has already announced. Nothing else in the release touches billing, so the fix can go out separately next week without being tied to anyone's date.

Waiting costs little. The reconciliation job has caught every case, no money has moved wrong, and each flag is about 10 minutes of a support agent's time. The retry should bring that close to zero in the meantime.

The retry has two weaknesses. 500 local runs say nothing about production load, where the commit lag could exceed 200 ms. And because it hides the race, we stop seeing it. So I'd keep watching the reconciliation flags after Friday: if they don't drop to near zero, the retry isn't holding and we pull the proper fix forward. I'd also open the ticket for the callback fix now so the retry doesn't become permanent.
