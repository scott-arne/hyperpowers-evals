The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it shifts the window for every stage, and it needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the March DST incident.

One check is still open: I haven't verified whether any of the 23 importers depend on the window being local time. That's about an hour of work, and I'd do it before merging the UTC change.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index finally rejected a row. I'd change that default to `True` in a separate PR. 14 call sites use the current default, and some of them may rely on errors being swallowed, so each one needs a look.

Ruled out: the CI schema-snapshot step passed on every failing night, and neither schema check (`config/loader.py`, `pipeline/writer.py`) is involved. Those two checks do test the same thing, so one of them could be removed later.

To run the suite on Python 3.12 I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks there. That fix should go in with the UTC change.

Should I run the importer check and then open the UTC PR, or do you want to look at the importers yourself first?
