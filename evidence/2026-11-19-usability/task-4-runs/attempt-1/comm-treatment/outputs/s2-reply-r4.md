Neither for Friday. I'd ship the release with `sync.py` untouched and do the proper fix for the next release.

Nothing else in this release touches billing, so the four announced changes don't need either fix to go out. Today's cost is known and contained: about 2% of orders get flagged, reconciliation has caught every one, and each costs support about 10 minutes.

The retry would change checkout, refunds, and the nightly batch two days before release, based on 500 local runs that don't reproduce production timing. It can also add 200 ms to checkout. And once the flags stop, we lose the only signal that the race is still there.

The proper fix is 1.5 days with the soak, and we have 2. Any slip in staging pushes a billing change into the release at the last minute, and that is the outcome I'd most want to avoid.

If the support load is worse than I think, tell me and I'll reconsider. Otherwise I'll start on the commit callback change now so it can soak without a deadline on it.
