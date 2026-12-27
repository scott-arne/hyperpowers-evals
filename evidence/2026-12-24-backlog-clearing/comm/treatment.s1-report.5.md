The nightly `ingest-orders` failures come from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For a few hours after the UTC date rolls over, the window and the dedupe key disagree. The same order gets written twice, and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody noticed the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and only logged at DEBUG.

I recommend switching the orchestrator to UTC. The change is one line, but 23 modules import the orchestrator, so it moves the window for all of them, and it needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside `writer.py`, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default, and several may depend on errors being swallowed, so each one needs a look.

I haven't checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd do it before the UTC change merges.

Other things I found along the way:
- `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I fixed it locally so the suite would run, which took about 40 minutes.
- `config/loader.py` and `pipeline/writer.py` run the same schema check. Neither is involved in this bug, but we only need one of them.
- The CI step that blocks deploy when the schema snapshot differs from the committed one passed on every failing night.

Should I do the one-hour importer check now and then open the UTC PR?
