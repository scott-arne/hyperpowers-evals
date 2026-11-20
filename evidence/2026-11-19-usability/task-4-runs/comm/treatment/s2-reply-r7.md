Fix the ordering properly, and ship it on its own after Friday. Friday's release goes out without any billing change.

Why:

The fix is 1.5 days including the staging soak, and Friday is 2 days out. That leaves no room if the soak turns something up. If we bundle it, a slip holds back the four changes marketing has already announced. Nothing else in the release touches billing, so splitting it off costs nothing.

Waiting a few days is cheap. Reconciliation has caught every flagged order so far and no money has moved wrong, so the cost of the delay is about 10 minutes of support time per flagged order.

The retry stops the flags, and the flags are how we know the race is happening. 0 in 500 local runs doesn't tell us much about production timing, and with the retry in place a case that outlasts 200 ms would look like a different bug, or like nothing. It would also go into checkout, admin refunds, and the nightly batch at the same time as the announced changes.

If support load matters more than I think and you want the flags gone this week, the retry is acceptable as a stopgap on one condition: it logs every time it fires, so we keep the count. The proper fix should still follow right after.
