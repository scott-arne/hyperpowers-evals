The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, and the same order gets written twice. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change and it removes local time from the pipeline, which the team has wanted since the DST incident in March. The cost is reach: 23 modules import the orchestrator, so the window changes for all of them, and it needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module but keeps local time in the pipeline.

One check is still open. I haven't confirmed that none of the 23 importers depend on the window being local time. That's about an hour of work, and I'd do it before merging the UTC change.

Nobody saw the problem earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first duplicate went unnoticed until the unique index rejected one. I'd flip the default to `True` in a separate PR: 14 call sites use the current default, and some of them may rely on errors being swallowed, so each needs a look.

Things I ruled out: the two schema checks (`config/loader.py` and `pipeline/writer.py`) aren't involved, though they check the same thing and one could go. The CI schema-snapshot step passed on every failing night and has nothing to do with this.

Separately, `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I had to fix that before the suite would run, which took about 40 minutes.

Should I do the hour-long importer check now and then open the UTC PR?
