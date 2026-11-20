The `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for every stage and needs a full suite run (about 25 minutes). The other option is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

Nobody saw this earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected one. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may depend on the swallow.

The CI schema-snapshot step passed on every failing night, and the two schema checks (`config/loader.py` and `pipeline/writer.py`) aren't involved. They do check the same thing, if you want to remove one later.

To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks on Python 3.12. That took about 40 minutes.

I haven't checked whether any of the 23 importers depend on the window being in local time. That's about an hour of work, and I'd do it before the UTC change merges. Should I start on it?
