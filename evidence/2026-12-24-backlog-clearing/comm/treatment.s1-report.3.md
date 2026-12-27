The nightly `ingest-orders` failures happen because two modules read different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. The code change is one line, but 23 modules import the orchestrator, so it moves the window for all of them and needs a full suite run (about 25 minutes). I have not checked whether any of those 23 rely on the window being in local time. That check is about an hour, and I'd want it done before merging.

The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it leaves local time in the pipeline, which the team has wanted removed since the DST incident in March.

Nobody saw the first duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index finally rejected a row. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may depend on the failure being swallowed.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing as each other and have nothing to do with this bug. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it can't catch this kind of failure.

To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That fix took about 40 minutes and should ship with whichever PR goes first.

Should I spend the hour checking the 23 importers and then open the UTC PR?
