The nightly `DuplicateKeyError` comes from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were logged at DEBUG and dropped until the unique index rejected a row.

I recommend switching the orchestrator to UTC. The change is one line, but every stage calls through the orchestrator and 23 modules import it, so it moves the window for all of them and needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may rely on failures being swallowed, so it needs its own review.

I have not checked whether any of the 23 importers depend on the window being local time. That check takes about an hour, and it is the main open risk for the UTC fix.

Other findings:
- To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12 (about 40 minutes). That fix is in my working tree.
- The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing. Neither is involved in this bug.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it would not have caught this.

Should I do the one-hour importer check before opening the UTC PR, or open the PR now and rely on the full suite?
