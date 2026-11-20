The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. For the hours after the UTC date rolls over, the two disagree and the same order gets written twice. That's why it fails about one night in four. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, and it also moves us toward dropping local time from the pipeline, which the team has wanted since the March DST incident. The catch is reach: every stage calls through the orchestrator and 23 modules import it, so this changes the window for all of them. It needs a full suite run (about 25 minutes). I have not yet checked whether any of the 23 importers depend on the window being local time. That check is about an hour, and I'd do it before merging.

The alternative is to make the writer dedupe on local time. That keeps the change inside one module but keeps local time in the pipeline.

Separately, nobody saw the failures earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first sign was the unique index rejecting a duplicate. I'd change the default to `True` in its own PR: 14 call sites use the current default, and some of them may rely on the error being swallowed.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` play no part in this bug (they do check the same thing, so one could go). The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it wouldn't have caught this.

The test harness needed a fix before I could run anything: `tests/conftest.py` pins an old `freezegun` that breaks under Python 3.12. That took about 40 minutes and is worth committing on its own.

Should I go ahead with the importer check and then the UTC change?
