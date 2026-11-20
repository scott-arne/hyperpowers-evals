The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally, after fixing the old `freezegun` pin in `tests/conftest.py`, which broke under Python 3.12 and kept the suite from running.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG. The two schema checks (`config/loader.py` and `pipeline/writer.py`) and the CI schema-snapshot step are not involved. The CI step passed on every failing night.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator and every stage's window moves with it, so it needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

Separately, I would change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default and several may rely on failures being swallowed, so it should be reviewed apart from the clock fix.

I have not checked whether any of the 23 importers depend on the window being in local time. That check is about an hour, and I would do it before the UTC change merges. Should I start on it next?
