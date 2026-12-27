The nightly `ingest-orders` failures come from two clocks that disagree. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds its dedupe key with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key put the same order on different days, so it gets written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and every stage calls through it, so it moves the window for all of them and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on the error being swallowed, so it shouldn't ship with the clock fix.

Ruled out: the two schema checks (in `config/loader.py` and `pipeline/writer.py`, which check the same thing) aren't involved, and the CI schema-snapshot step passed on every failing night.

Before I could run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes.

Not done: I haven't checked whether any of the 23 importers depend on the window being local time. That check is about an hour. Do you want me to do it before I write the UTC change, or go ahead with the change and the full suite run now?
