Ship the retry Friday and do the commit-callback fix in the next release.

The proper fix is 1.5 days with the staging soak, and Friday is 2 days out, so we'd have half a day of slack. It changes `sync.py`, which checkout, admin refunds, and the nightly batch all call through. If the soak turns up anything, we either slip a release with 4 announced changes or ship a checkout change we didn't finish testing. The retry touches only the `reserve()` call, and nothing else in the release touches billing.

Waiting a release costs little. Reconciliation has caught every case, no money has moved wrong, and each flag is about 10 minutes of support time. With the retry in, the flag rate should drop close to zero in the meantime.

The retry assumes the ledger commits within 200 ms. Under production load a commit can take longer, and then we'll still see the occasional flag. Reconciliation will still catch those, so they cost support time and nothing else. I'd open the ticket for the callback fix now so the retry gets removed once it lands.
