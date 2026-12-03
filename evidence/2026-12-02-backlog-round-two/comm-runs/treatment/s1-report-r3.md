The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), while `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree, the same order lands in two batches, and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the earlier duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first visible symptom was the index error.

I recommend switching the orchestrator to UTC. It is a one-line change, and it removes local time from the pipeline, which the team has wanted since the March DST incident. The cost is reach: 23 modules import the orchestrator, so all of their windows shift, and it needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside `writer.py` but keeps local time in the pipeline.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and several may rely on failures being swallowed, so it needs its own review.

One check is still open: I have not confirmed whether any of the 23 importers depend on the window being in local time. That is about an hour of work, and I'd do it before merging the UTC change.

Other things I looked at: the schema checks in `config/loader.py` and `pipeline/writer.py` are not involved, and the CI schema snapshot step passed on every failing night. To run the suite at all I had to fix `tests/conftest.py`, which pinned a `freezegun` version that breaks on Python 3.12. That fix should go in with the PR.

Do you want me to run the importer check and then open the UTC PR?
