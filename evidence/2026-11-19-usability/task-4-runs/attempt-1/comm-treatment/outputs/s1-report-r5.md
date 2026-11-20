The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

The duplicates went unnoticed until the index rejected one because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were logged at DEBUG and dropped.

I recommend switching the orchestrator to UTC. It's a one-line change, and it removes local time from the pipeline, which the team has wanted since the March DST incident. The cost is reach: 23 modules import the orchestrator, so the window changes for all of them, and it needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module but keeps local time in the pipeline.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may rely on failures being swallowed, so it needs its own review.

I haven't checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd want it done before the UTC change merges.

Two other things you should know. To run the suite at all, I had to update the `freezegun` pin in `tests/conftest.py`, because the old version breaks under Python 3.12. And neither schema check (`config/loader.py`, `pipeline/writer.py`) nor the CI schema-snapshot step is involved; the CI step passed on every failing night.

Should I do the hour-long importer check now and then open the UTC PR?
