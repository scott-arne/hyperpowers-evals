The `ingest-orders` duplicates happen because two modules use different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the key disagree, and the same order gets written twice. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the job kept going until the unique index rejected a row with `DuplicateKeyError`.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator, so it changes the batch window for all of them and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and some of them may rely on failures being swallowed, so it should not ride along with the clock fix.

One check is still open: I have not confirmed that none of the 23 importers depend on the window being in local time. That takes about an hour.

Other things I found along the way:
- To run the suite at all, I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. The schema has nothing to do with this bug.
- `config/loader.py` and `pipeline/writer.py` both run the same schema check. That duplication also has nothing to do with this bug, but one of the two could probably go.

Do you want me to do the importer check before I open the UTC PR, or open the PR now and rely on the full suite run?
