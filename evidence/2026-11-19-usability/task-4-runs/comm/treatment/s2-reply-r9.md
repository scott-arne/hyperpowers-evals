Fix the ordering properly, but in the release after Friday. Friday ships the 4 announced changes with no billing change at all.

Why not the retry: it goes into checkout, admin refunds, and the nightly batch with only 500 local runs behind it and no staging soak. It also hides the race, so reconciliation stops flagging the orders and we lose our only measure of whether it's still happening. Any commit slower than 200 ms still hits the race.

Why not the proper fix for Friday: 1.5 days against 2 leaves half a day of slack. If the soak turns up anything, either the 4 announced changes slip with it or we pull billing out at the last minute anyway.

Waiting costs little. Reconciliation has caught every case so far and no money has moved wrong, so the cost is about 10 minutes of support time per flagged order (2% of orders) until the next release. Since nothing else in Friday's release touches billing, leaving `sync.py` alone keeps it out of Friday's risk entirely.

If support volume makes 2% too expensive to carry for another cycle, tell me and I'd look at shipping the fix as its own small release once the soak passes, rather than tying it to Friday.
