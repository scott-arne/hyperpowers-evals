Fix the ordering properly. Ship Friday without any billing change and put the fix in the next release.

Leaving billing out on Friday costs the least. Reconciliation has caught every flagged order so far and no money has moved wrong, so waiting a week costs support about 10 minutes per flagged order. Nothing else in the release touches billing, so the 4 announced changes ship as planned.

I'd skip the retry because it would go into checkout, refunds, and the nightly batch with 500 local runs as the only evidence and no staging time. It also leaves the race in place. Any ledger commit slower than the backoff still gets flagged, and we'd stop seeing how often the race actually happens.

Squeezing the proper fix into Friday doesn't work either. It's 1.5 days including the soak, out of 2. If the soak turns up anything, we either hold the marketing release or ship an unsoaked billing change.

One thing I don't know is our order volume. If 2% of a week's orders is more support time than we can absorb, the retry becomes worth reconsidering as a stopgap.
