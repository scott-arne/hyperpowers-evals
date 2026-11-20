The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the unique index was the first thing to report it.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator and all of their windows move with it, so it needs a full suite run (about 25 minutes). The other option is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I would also change the `retry()` default to `raise_on_exhaust=True`, in its own PR. 14 call sites use the current default and several may depend on failures being swallowed, so it should be reviewed apart from the clock fix.

I have not checked whether any of the 23 importers depend on the window being local time. That check takes about an hour, and I would do it before merging the UTC change.

Smaller findings: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, and I had to fix it (about 40 minutes) before the suite would run. That fix is in my working tree. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing; neither is involved in this bug. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it cannot catch this class of failure.

Should I run the importer check now and then open the UTC PR?
