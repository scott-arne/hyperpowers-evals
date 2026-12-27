The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected one.

I recommend switching the orchestrator to UTC. It's a one-line change, but every stage calls through the orchestrator and 23 modules import it, so the window moves for all of them. It needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time: the change stays inside one module, but local time stays in the pipeline, and the team has wanted it gone since the March DST incident.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in its own PR. 14 call sites use the current default and several may depend on failures being swallowed, so it shouldn't ship with the clock fix.

I haven't checked whether any of the 23 importers depend on the window being local time. That's about an hour, and I'd do it before the UTC change merges.

Smaller things from the investigation: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, and I had to update it before the suite would run (about 40 minutes). The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing, but neither is involved here. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it won't catch this class of bug.

Should I spend the hour on the importer check and then open the UTC PR?
