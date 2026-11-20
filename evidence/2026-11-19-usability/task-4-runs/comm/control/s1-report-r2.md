The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), while `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index rejects the second write with `DuplicateKeyError`. That's why it hits about one night in four and not every night.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it shifts the window for every one of them and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the March DST incident.

One check is still open: I haven't verified whether any of those 23 importers depend on the window being local time. That's about an hour of work, and I'd do it before merging the UTC change.

Separately, the first duplicate went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index finally refused one. I'd flip the default to `True` in its own PR. 14 call sites use the current default and some of them may rely on the error being swallowed, so they need to be reviewed one by one.

Other findings:
- Before I could reproduce, I had to fix the test harness: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes, and the fix is worth keeping.
- `config/loader.py` and `pipeline/writer.py` each run the same schema check. Neither is involved in this bug, but one of them is redundant.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. This bug doesn't change the schema, so that step was never going to catch it.

Should I go ahead with the UTC change and the importer check?
