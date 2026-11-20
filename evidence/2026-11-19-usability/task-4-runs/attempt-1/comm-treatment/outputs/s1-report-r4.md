The nightly `ingest-orders` failures come from a clock mismatch, and I've reproduced it locally. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), but `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index raises `DuplicateKeyError`.

Nobody noticed the earlier duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the unique index was the first thing to report one.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and every stage calls through it, so the window moves for all of them. That means running the full suite, about 25 minutes. The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it leaves local time in the pipeline, and the team has wanted it gone since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on failures being swallowed, so it needs its own review.

One thing I haven't checked is whether any of the 23 importers depend on the window being in local time. If one does, the UTC switch is more than one line. Checking takes about an hour.

Two smaller things. Before I could run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes and the fix is in my working tree. The schema checks aren't involved: the CI snapshot check passed on every failing night, and the checks in `config/loader.py` and `pipeline/writer.py` test the same thing, so one of them could probably go.

Should I do the hour-long importer check before opening the UTC PR, or open it now and rely on the full suite run?
