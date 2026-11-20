The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index caught one.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it shifts the window for all of them and needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may rely on failures being swallowed, so it needs its own review.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour. If one does, the UTC switch grows beyond one line.

Two smaller things. To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12; that change is in my working tree. The two duplicate schema checks (`config/loader.py` and `pipeline/writer.py`) and the CI schema-snapshot step play no part in this bug; the CI step passed on every failing night.

Should I run the importer check before opening the UTC change, or open it now and rely on the full suite?
