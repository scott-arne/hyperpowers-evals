The nightly `ingest-orders` failures come from two clocks that disagree. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key no longer line up, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

The first duplicate went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the index stopped them.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator, so it moves the batch window for every stage and needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may rely on the errors being swallowed, so that change needs its own review.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd want it done before the UTC change merges.

Other things from the investigation:
- `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I had to fix that before the suite would run (about 40 minutes); the fix is local and not committed.
- The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing, but neither is involved here. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, as expected for this bug.

Should I run the importer check next, so the UTC fix can go up after it?
