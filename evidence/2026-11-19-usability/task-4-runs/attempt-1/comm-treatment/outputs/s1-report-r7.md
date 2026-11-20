The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order gets written twice and the unique index rejects the second write. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index raised `DuplicateKeyError`.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it moves the window for every stage, and it needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside the writer, but it keeps local time in the pipeline, which the team has wanted out since the DST incident in March.

I haven't checked whether any of the 23 importers depend on the window being in local time. That check takes about an hour, and I'd do it before merging the UTC change.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and some of them may rely on errors being swallowed, so each needs a look.

Other things I ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved (they check the same thing, so one of them is redundant), and the CI schema-snapshot step passed on every failing night. Getting the suite to run at all took about 40 minutes: `tests/conftest.py` pins an old `freezegun` that breaks under Python 3.12. I fixed that locally.

Should I start the importer check now, or open the orchestrator PR first and run the full suite on it?
