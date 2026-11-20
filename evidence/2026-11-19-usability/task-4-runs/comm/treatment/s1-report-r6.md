The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

Nobody saw the duplicates earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first visible sign was the index rejecting a write.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator and all of their windows move with it, so it needs the full suite (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the March DST incident.

Separately, I would change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default and several may depend on errors being swallowed, so it should not ship with the clock fix.

I have not checked whether any of the 23 importers depend on the window being local time. That check is about an hour, and it is the main risk in the UTC switch.

Things that are not involved: the two schema checks (`config/loader.py` and `pipeline/writer.py`, which check the same thing), and the CI step that blocks deploy on a schema snapshot diff, which passed on every failing night. Before I could run the suite at all, I had to fix an old `freezegun` pin in `tests/conftest.py` that broke under Python 3.12; that took about 40 minutes.

Do you want me to run the importer check before opening the UTC PR, or open it now and rely on the full suite?
