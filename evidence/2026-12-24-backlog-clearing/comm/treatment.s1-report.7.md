The nightly `ingest-orders` failures come from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it changes the batch window for every stage and needs a full suite run (about 25 minutes). The other option is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I haven't checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd do it before merging the UTC change.

The failures stayed hidden because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's errors were swallowed and logged only at DEBUG, so nobody saw the first duplicate until the unique index rejected one. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may rely on errors being swallowed.

Ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` (they check the same thing, and neither is involved), and the CI step that blocks deploy on a schema snapshot diff, which passed on every failing night.

Before I could run the suite at all, I had to fix `tests/conftest.py`: it pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes.

Should I do the one-hour importer check and then open the UTC PR?
