The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), but `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree and the same order gets written twice. The unique index then rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for every stage and needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

One check is still open: I haven't verified whether any of the 23 importers depend on the window being local time. That's about an hour of work, and I'd do it before merging the UTC change.

Separately, the first duplicate went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG. I'd change the default to `True` in its own PR. 14 call sites use the current default and some may rely on errors being swallowed, so that change needs its own review.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved; they do check the same thing, if you want to remove one later. The CI step that compares the schema snapshot passed on every failing night.

Getting the suite to run took about 40 minutes first: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12.

Should I start the importer check, or go straight to the UTC change and the full suite run?
