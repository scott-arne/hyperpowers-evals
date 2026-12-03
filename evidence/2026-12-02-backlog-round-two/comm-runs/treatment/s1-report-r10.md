I found the cause of the `ingest-orders` DuplicateKeyError. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds its dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree and the same order gets written twice. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it changes the batch window for all of them. Before merging we need the full suite (about 25 minutes) and a check that none of those 23 importers depend on the window being local time. I haven't done that check yet. I estimate about an hour.

The other option is to make the writer dedupe on local time instead. That keeps the change inside `writer.py`, but it leaves local time in the pipeline, which the team has wanted out since the March DST incident.

The bug went unnoticed until the unique index rejected a row because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG. I'd change that default to `True` in a separate PR. 14 call sites use the current default, and some may rely on errors being swallowed, so each one needs a look.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved. They also check the same thing, so one of them could go. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, as expected for a bug that doesn't touch the schema.

One side fix: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, so the suite wouldn't run until I fixed it. That took about 40 minutes.

Should I do the one-hour check on the 23 importers next, then open the UTC change?
