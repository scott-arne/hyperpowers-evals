Ship the retry Friday, and land the commit-callback fix in the next release.

The proper fix is 1.5 days with the staging soak, and we have 2. That leaves half a day of slack for a change to `sync.py` and `ledger/client.py`, which reaches checkout, admin refunds, and the nightly batch all at once. If the soak turns up anything, we either slip the four announced changes or ship a billing change we didn't finish testing. The retry only touches the `reserve()` call, so if it misbehaves, the worst case is the same flagged order we get today.

The cost of waiting a release is small. Reconciliation has caught every case, no money has moved wrong, and each flag costs about 10 minutes of support time.

Two caveats. 500 local runs say the 200 ms backoff covers the commit delay on a laptop; under production load a commit can take longer, so expect some flags to get through. Reconciliation will still catch those, but we should watch the flag rate after release. And the retry hides the race without removing it, so I'd open the ticket for the callback fix now and remove the retry in the same PR, so it doesn't stay in the code once the real fix is in.
