The `ingest-orders` failures come from two clocks: `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator, so it changes the batch window for every stage and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

One thing I have not checked: whether any of the 23 importers depend on the window being local time. That is about an hour of work, and I'd do it before merging the UTC change.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG. I'd change the default to `True` in a separate PR: 14 call sites use the default, and some of them may rely on the error being swallowed.

The CI schema snapshot check passed on every failing night, since this bug doesn't change the schema. The two schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing, but neither is involved here.

To run the suite I had to fix `tests/conftest.py` first: it pinned an old `freezegun` that breaks under Python 3.12. That change is in the working tree.

Should I spend the hour on the importer check and then open the UTC PR?
