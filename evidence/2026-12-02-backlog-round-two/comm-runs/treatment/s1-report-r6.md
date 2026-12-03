The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds its dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for all of them. I haven't checked whether any of those 23 depend on the window being local time; that check takes about an hour and I'd do it before merging. The full suite run after the change takes about 25 minutes.

The alternative is to make the writer dedupe on local time. That keeps the change inside `writer.py`, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

Nobody saw the duplicates earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first visible symptom was the unique index error. I'd change the default to `raise_on_exhaust=True` in a separate PR: 14 call sites use the current default, and some of them may rely on errors being swallowed.

Two things that aren't involved: the duplicate schema checks in `config/loader.py` and `pipeline/writer.py` (they check the same thing as each other, but neither touches this bug), and the CI step that blocks deploy on a schema snapshot diff, which passed on every failing night.

To reproduce the bug I first had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. The suite didn't run at all until I fixed it (about 40 minutes), so that fix needs to go in with whichever PR lands first.

Should I run the one-hour importer check and then make the UTC change?
