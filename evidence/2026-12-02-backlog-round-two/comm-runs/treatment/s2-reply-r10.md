Ship the retry Friday, and start the commit-callback fix now so it goes out on its own in the next release.

The proper fix only fits if nothing goes wrong. It's 1.5 days including the staging soak, Friday is 2 days out, and it changes `sync.py` for checkout, admin refunds, and the nightly batch all at once. If the soak turns up anything, we either hold the 4 changes marketing already announced or ship a billing change we didn't finish testing.

Waiting a release costs little. Reconciliation has caught every flagged order so far and no money has moved wrong, so the cost is about 10 minutes of support time per flag. The retry should cut that close to zero, and if it misses one, reconciliation still catches it.

Nothing else in the release touches billing, so the real fix doesn't need to ride with Friday's changes. It can soak properly and ship by itself.

Two conditions on the retry. Log every time it fires, because once it's in, reconciliation stops showing us the race and that log is how we'll know how often it still happens. And put a ticket on it to be removed when the callback fix lands, so it doesn't turn permanent.
