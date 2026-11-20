The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree, the same order lands in two windows, and the second write hits the unique index as `DuplicateKeyError`. I reproduced it locally.

Nobody saw the earlier duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index finally rejected one.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator and every stage calls through it, so their windows all move, and it needs the full suite (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module but leaves local time in the pipeline, which the team has wanted out since the DST incident in March.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and some of them may rely on errors being swallowed, so it should be reviewed on its own rather than ride along with the clock fix.

I have not checked whether any of the 23 importers depend on the window being in local time. That check would take about an hour, and it is the main risk in the UTC change.

The two schema checks (`config/loader.py` and `pipeline/writer.py`, which duplicate each other) and the CI schema-snapshot step are not involved; the snapshot step passed on every failing night. Getting the suite to run first cost about 40 minutes: `tests/conftest.py` pins an old `freezegun` that breaks on Python 3.12, and I fixed that locally.

Do you want me to do the hour-long importer check before making the UTC change, or make the change now and rely on the full suite?
