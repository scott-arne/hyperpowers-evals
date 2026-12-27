The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for every stage, and it needs the full suite (about 25 minutes). The other option is making the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

One check is still open: I haven't confirmed whether any of the 23 importers depend on the window being local time. That's about an hour of work, and I'd do it before merging the UTC change.

Separately, the failures went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failed retries were logged only at DEBUG, so the first duplicate showed up only when the index rejected it. I'd change the default to `True` in its own PR: 14 call sites use the current default, and several may rely on the error being swallowed.

Some things I ruled out. The two schema checks (`config/loader.py` and `pipeline/writer.py`) aren't involved, though they check the same thing, so one could go later. The CI schema-snapshot step passed on every failing night, so it can't catch this kind of bug.

To run the suite at all I had to fix `tests/conftest.py` first. It pinned an old `freezegun` that breaks under Python 3.12, and that took about 40 minutes. The fix is in my working tree.

Should I start on the importer check, or open the UTC change now and do the check during review?
