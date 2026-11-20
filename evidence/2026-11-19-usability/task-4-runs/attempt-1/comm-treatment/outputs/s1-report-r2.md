I found the cause of the nightly `ingest-orders` failures. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), but `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the few hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a write.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and all of their windows move with it, so it needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it leaves local time in the pipeline, which the team has wanted to remove since the March DST incident.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on failures being swallowed, so that change needs its own review.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour and should happen before the UTC change merges.

Two smaller things. Before I could run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12; that took about 40 minutes and the fix is worth keeping. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing and play no part in this bug, and the CI schema-snapshot step passed on every failing night, so nothing in CI would have caught it.

Should I run the importer check and then open the UTC PR?
