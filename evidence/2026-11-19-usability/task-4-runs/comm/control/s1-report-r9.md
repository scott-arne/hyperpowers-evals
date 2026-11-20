The `DuplicateKeyError` in `ingest-orders` comes from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, and the same order gets written twice. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it changes the batch window for every stage, and it needs a full suite run (about 25 minutes). Before merging, someone should check whether any of those 23 importers depend on the window being local time. I didn't do that check; I estimate about an hour.

The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row. I'd change that default to `True` in a separate PR: 14 call sites use the current default, and several may rely on failures being swallowed, so each one needs a look.

Things I ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved (they check the same thing, so one of them is redundant), and the CI schema-snapshot step passed on every failing night.

One cost to know about: `tests/conftest.py` pins an old `freezegun` that breaks under Python 3.12. I had to fix that before the suite would run, which took about 40 minutes, so anyone running the suite on 3.12 will need that fix too.

Do you want the UTC change, and should I do the one-hour importer check first?
