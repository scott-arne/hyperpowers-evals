The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree and the same order is written twice, which the unique index rejects with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`, so the writer's failures were swallowed and logged only at DEBUG.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it shifts the window for all of them and needs a full suite run (about 25 minutes). The alternative is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the March DST incident.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in its own PR. 14 call sites use the current default and some may rely on errors being swallowed, so it shouldn't ship with the clock fix.

One check is not done: I haven't confirmed whether any of the 23 importers depend on the window being local time. That's about an hour, and I'd do it before merging the UTC change.

Smaller findings:
- I had to fix the test harness before I could reproduce anything: `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. That cost about 40 minutes, and the fix is worth keeping.
- `config/loader.py` and `pipeline/writer.py` both run the same schema check. Neither is involved in this bug.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it won't catch this class of bug.

Should I spend the hour on the importer check now and then open the UTC PR?
