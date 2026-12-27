The `DuplicateKeyError` comes from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for all of them and needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted gone since the March DST incident.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and some may rely on errors being swallowed, so it shouldn't ship with the clock fix.

One thing I haven't done: I didn't check whether any of the 23 importers rely on the window being in local time. If one does, the UTC switch isn't a one-line change. That check takes about an hour.

Other things I found along the way:
- `tests/conftest.py` pinned an old `freezegun` that breaks on Python 3.12. I had to fix that before the suite would run (about 40 minutes).
- The two schema checks (`config/loader.py` and `pipeline/writer.py`) check the same thing. Neither one is involved in this bug.
- The CI schema-snapshot step passed on every failing night, so it wouldn't have caught this.

Should I do the hour-long importer check before making the UTC change, or make the change and rely on the full suite run?
