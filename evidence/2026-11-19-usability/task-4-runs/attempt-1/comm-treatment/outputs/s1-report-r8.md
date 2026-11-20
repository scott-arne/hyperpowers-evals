The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree about which day an order belongs to, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index stopped the write.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so the batch window changes for all of them and the full suite needs to run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted removed since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on errors being swallowed, so it needs its own review.

I have not checked whether any of the 23 importers depend on the window being local time. That check is about an hour, and it's the main risk in the UTC change.

Two smaller things. To run the suite at all I had to update the `freezegun` pin in `tests/conftest.py`, because the old version breaks under Python 3.12. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing as each other, and neither they nor the CI schema snapshot step are involved in this bug.

Should I do the importer check before opening the UTC PR?
