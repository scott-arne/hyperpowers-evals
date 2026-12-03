`ingest-orders` fails because two modules use different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For a few hours after the UTC date rolls over, the window and the dedupe key disagree. The same order gets written twice, and the unique index rejects the second write with `DuplicateKeyError`. I reproduced this locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG.

I recommend switching the orchestrator to UTC. The code change is one line, but every stage calls through the orchestrator and 23 modules import it, so the window changes for all of them. It needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it also keeps local time in the pipeline, and the team has wanted it gone since the DST incident in March.

One check is still open: I have not looked at whether any of the 23 importers depend on the window being in local time. That takes about an hour, and I would do it before merging the UTC change.

I would also change the `retry()` default to `raise_on_exhaust=True`, in its own PR. 14 call sites use the current default and several may rely on errors being swallowed, so that change needs its own review.

These are not involved in the bug: the schema checks in `config/loader.py` and `pipeline/writer.py` (they check the same thing, so one could go), and the CI step that compares the schema snapshot, which passed on every failing night.

To run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That fix will show up in the diff.

Should I do the hour-long importer check now and then open the UTC PR?
