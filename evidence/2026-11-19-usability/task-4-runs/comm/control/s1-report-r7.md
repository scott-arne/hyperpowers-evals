The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, and it removes local time from the pipeline, which the team has wanted since the DST incident in March. The cost is reach: 23 modules import the orchestrator, so the change moves the window for all of them, and it needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module but keeps local time in the pipeline.

Before merging, someone should check whether any of the 23 importers depend on the window being local time. I didn't do that check. It's about an hour.

The failure went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were logged at DEBUG and dropped, so nobody saw a duplicate until the unique index rejected one. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and some of them may rely on errors being dropped.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved (they check the same thing, so one may be redundant). The CI step that blocks deploy on a schema snapshot diff passed on every failing night.

Also, `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I fixed that to get the suite running, which took about 40 minutes.
