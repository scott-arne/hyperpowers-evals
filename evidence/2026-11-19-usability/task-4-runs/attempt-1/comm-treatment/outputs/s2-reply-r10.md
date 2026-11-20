Ship the retry Friday, and do the commit-callback fix as its own change right after the release.

The proper fix is 1.5 days including the soak, and we have 2. That leaves half a day of slack, and the change runs through checkout, refunds, and the nightly batch. If the soak turns up anything, either the four announced changes slip or we ship a billing change we haven't finished testing. The bug costs much less than that risk: reconciliation has caught every case, no money has moved wrong, and each flag costs about 10 minutes of support time.

The retry has limits we should keep in mind. It hides the race and leaves it in place. The 500 clean runs were local, so production load could still produce flags, and when the retry fires it adds 200 ms to that checkout. Reconciliation stays our backstop until the real fix lands, so leave its alerting as it is. Shipping the callback fix by itself next week also means that if it causes trouble, billing is the only thing we have to roll back.
