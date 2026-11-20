The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so the window changes for all of them and it needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

Nobody saw the first duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were only logged at DEBUG. I'd change the default to `True` in a separate PR: 14 call sites use the default, and several may depend on errors being swallowed.

The two schema checks (`config/loader.py` and `pipeline/writer.py`) and the CI schema-snapshot step are not involved. The CI step passed on every failing night.

Before I could run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12.

I have not checked whether any of the 23 importers depend on the window being local time. That check takes about an hour. Should I do it before opening the UTC PR, or open the PR now and rely on the full suite run?
