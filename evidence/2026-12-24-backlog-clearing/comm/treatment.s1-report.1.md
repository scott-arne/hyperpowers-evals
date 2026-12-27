The nightly `ingest-orders` failures come from two clocks that disagree. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key don't line up, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. The code change is one line, but 23 modules import the orchestrator, so it moves the batch window for all of them, and it needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

One check is still open: I haven't looked at whether any of the 23 importers depend on the window being local time. That's about an hour.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were logged at DEBUG and dropped until the unique index rejected a row. I'd change the default to `True` in a separate PR, since 14 call sites use the current default and some of them may rely on the errors being dropped.

Other things I found along the way:
- The schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved. They check the same thing, so one of them could be removed later.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. This bug doesn't change the schema, so that step couldn't have caught it.
- It took about 40 minutes before the suite would run: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I fixed the pin to reproduce the bug.

Do you want me to do the one-hour importer check before I make the UTC change, or go ahead with the change now?
