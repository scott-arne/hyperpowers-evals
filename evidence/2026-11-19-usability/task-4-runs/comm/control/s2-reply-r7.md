Fix the ordering properly, and take it out of Friday's release. Ship the other four changes Friday as planned and send the `sync.py` fix in its own release next week.

That works because nothing else in Friday's release touches billing, so leaving the fix out costs the announced changes nothing. And waiting a few more days is cheap: reconciliation has caught every flagged order so far, no money has moved wrong, and each one costs a support agent about 10 minutes.

I don't want the retry because it only makes the race less likely. 200 ms was enough on my machine across 500 runs, but a slow ledger commit in production can take longer than that, and then the order gets flagged again. It would also change the checkout, refund, and nightly batch paths all at once, two days out, for a fix we'd plan to rip out later anyway.

The proper fix is 1.5 days including the staging soak. Starting it now to hit Friday leaves no slack if the soak turns anything up, and I'd rather not cut the soak on a change that reaches all three billing paths.
