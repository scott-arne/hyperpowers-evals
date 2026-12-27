The `DuplicateKeyError` comes from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index rejects the second write. I reproduced it locally.

I recommend switching the orchestrator to UTC. The change is one line, but 23 modules import the orchestrator and every one of their windows moves with it, so it needs a full suite run (about 25 minutes). I have not checked whether any of those 23 depend on the window being local time. That check would take about an hour.

The other option is to make the writer dedupe on local time. That keeps the change inside `writer.py`, but it keeps local time in the pipeline, which the team has wanted removed since the March DST incident.

Separately, `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG. That is why nobody saw a duplicate until the unique index rejected one. I'd change the default to `True` in its own PR: 14 call sites use the default, and several may rely on errors being swallowed.

Also ruled out: the two schema checks (`config/loader.py` and `pipeline/writer.py`) check the same thing and play no part in this bug. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, since the schema never changed. Before any of this I spent about 40 minutes fixing the test harness: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12.

Do you want me to do the hour-long check of the 23 importers before making the UTC change, or make the change now and rely on the full suite run?
