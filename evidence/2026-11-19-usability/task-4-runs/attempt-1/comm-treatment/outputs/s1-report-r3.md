The nightly `ingest-orders` failures come from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. The change is one line, but 23 modules import the orchestrator, so it shifts the window for every stage and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd want it done before the UTC change merges.

The duplicates went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were only logged at DEBUG. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may rely on failures being swallowed, so each needs a look.

Ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` (they check the same thing as each other) and the CI schema-snapshot step, which passed on every failing night.

Reproducing needed a harness fix first. `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, which cost about 40 minutes before the suite would run at all.

Should I run the one-hour importer check now and then open the UTC PR?
