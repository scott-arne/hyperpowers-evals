The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree, the same order is written twice, and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the batch window for all of them and needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I have not checked whether any of those 23 importers depend on the window being in local time. That check is about an hour, and I'd want it done before the UTC change merges.

The failures went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's errors were swallowed and logged only at DEBUG. Nobody saw a duplicate until the unique index rejected one. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may rely on errors being swallowed.

Not involved: the two schema checks in `config/loader.py` and `pipeline/writer.py` (they check the same thing, so one could go later), and the CI schema-snapshot step, which passed on every failing night.

To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks on Python 3.12.

Should I run the importer check next, or do you already know whether any of them expect local time?
