The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and all of their windows move with it, so it needs the full suite (about 25 minutes). I have not checked whether any of those 23 importers depend on the window being local time. That check is about an hour, and I'd do it before merging.

The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

Nobody saw the first duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row. I'd change that default to `True` in a separate PR: 14 call sites use the current default, and several may rely on the failure being swallowed, so each needs a look.

Ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved (they also check the same thing, so one could go later). The CI schema-snapshot step passed on every failing night.

Also, `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, so the suite wouldn't run until I fixed it. That cost about 40 minutes, and the fix should go in with whichever PR lands first.

Should I start the importer check now, or go straight to the UTC change and let the full suite catch problems?
