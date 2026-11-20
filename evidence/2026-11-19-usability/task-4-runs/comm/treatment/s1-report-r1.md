The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator, so it moves the window for every stage and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I would want it done before the UTC change merges.

The failures stayed invisible because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's errors were swallowed and logged only at DEBUG. Nobody saw a duplicate until the unique index rejected one. I would change the default to `True` in a separate PR: 14 call sites use the current default, and several may rely on errors being swallowed.

To run the suite at all, I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. The two schema checks (`config/loader.py` and `pipeline/writer.py`, which check the same thing) are not involved, and the CI schema-snapshot step passed on every failing night.

Do you want me to do the one-hour importer check first, or go straight to the UTC change and the full suite run?
