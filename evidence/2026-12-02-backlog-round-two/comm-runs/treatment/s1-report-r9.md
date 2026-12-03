The nightly `ingest-orders` failures come from two clocks disagreeing. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key don't line up, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the batch window for all of them and needs the full suite (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside `writer.py`, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

I have not checked whether any of those 23 importers depend on the window being local time. That check takes about an hour, and I'd want it done before the UTC change merges.

Separately, `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG. That's why nobody saw the first duplicate until the unique index rejected one. I'd change the default to `True` in its own PR: 14 call sites use the current default, and several may rely on errors being swallowed.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing as each other and play no part in this bug. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it can't catch this kind of failure.

To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That change is in the working tree.

Do you want me to run the importer check next, or go ahead with the UTC change and rely on the full suite to catch any importer that depends on local time?
