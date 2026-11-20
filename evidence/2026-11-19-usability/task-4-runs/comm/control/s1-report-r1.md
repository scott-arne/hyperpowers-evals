The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, and the same order gets written twice. That explains the roughly 1-in-4 failure rate.

The first duplicate went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row and raised `DuplicateKeyError`.

I recommend switching the orchestrator to UTC. It's a one-line change, but every stage calls through that module and 23 modules import it, so the window moves for all of them, and it needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it leaves local time in the pipeline, which the team has wanted out since the DST incident in March.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and some of them may rely on errors being swallowed, so I don't want that change in the same PR as the bug fix.

I have not checked whether any of the 23 importers depend on the window being local time. That check is about an hour, and I'd do it before merging the UTC change. Should I go ahead with it?

Other things I found along the way:
- Reproducing locally first meant fixing the test harness. `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, which took about 40 minutes.
- `config/loader.py` and `pipeline/writer.py` run the same schema check. Neither is involved in this bug, but one of them could be removed.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. That's expected, since this bug doesn't change the schema.
