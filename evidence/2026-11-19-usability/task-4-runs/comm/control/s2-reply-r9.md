Neither for Friday. Ship the release without touching billing, and do the proper fix in `sync.py` right after so it goes out in the next release.

The bug is already in production, and the reconciliation job has caught every case so far without any money moving wrong. Leaving it alone for one more release costs about 10 minutes of support time per flagged order, roughly 2% of runs.

The retry is the option I'd rule out. It changes checkout, admin refunds, and the nightly batch on the strength of a 200 ms guess about commit timing. 500 clean local runs tell us the guess works on a laptop, not under production load. And when it does miss, the order gets flagged less often, so the reconciliation report stops showing us how often the race actually happens.

The proper fix is 1.5 days including the staging soak, and Friday is 2 days out. That leaves no slack if the soak finds anything. Nothing else in this release touches billing, so adding it now puts checkout risk into a release whose four announced changes don't need it. If the soak slips, those four slip with it.

If you'd rather have the fix in Friday's release anyway, the condition I'd set is that the soak finishes clean by Thursday evening, and if it doesn't, billing comes out of the release.
