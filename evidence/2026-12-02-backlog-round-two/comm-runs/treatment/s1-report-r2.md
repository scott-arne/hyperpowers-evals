The nightly `ingest-orders` failures come from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, the same order is written twice, and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the index finally refused one.

I recommend switching the orchestrator to UTC. It is a one-line change, but 23 modules import the orchestrator, so it moves the batch window for every stage and needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I would also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on failures being swallowed, so that change needs its own review.

I have not checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I would do it before merging the UTC change.

Smaller items:
- Before I could run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks on Python 3.12. That took about 40 minutes, and the fix should go in with or before the UTC PR.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. It compares schemas, so it could not have caught this.
- `config/loader.py` and `pipeline/writer.py` both run the same schema check. Neither is involved in this bug, but one of them could be removed later.

Should I spend the hour on the importer check now and then open the UTC PR?
