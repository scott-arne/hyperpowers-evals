The `ingest-orders` duplicates come from a clock mismatch: `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. In the hours after the UTC date rolls over, the two disagree about which day an order belongs to, so the same order is written twice and the unique index raises `DuplicateKeyError`. That window falls inside the nightly run only on some nights, which matches the roughly 1-in-4 failure rate. I reproduced it locally.

I recommend switching the orchestrator to UTC. It is a one-line change, but every stage calls through the orchestrator and 23 modules import it, so the window moves for all of them and the full suite (about 25 minutes) has to pass. The alternative is to make the writer dedupe on local time. That keeps the change inside `writer.py`, but it leaves local time in the pipeline, which the team has wanted out since the DST incident in March.

One check is still open: I have not confirmed that none of the 23 importers depend on the window being in local time. That is about an hour of reading, and I would do it before merging the UTC change.

The failures went unnoticed because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failed attempts were swallowed and logged only at DEBUG, so the first duplicate surfaced only when the unique index rejected it. I'd change the default to `True` in a separate PR: 14 call sites use the current default, and several may rely on errors being swallowed, so each needs a look.

Things I ruled out: the schema checks in `config/loader.py` and `pipeline/writer.py` are not involved (they check the same thing, so one of them could go later). The CI step that blocks deploy on a schema snapshot diff passed on every failing night, as expected, since the schema never changed.

Separately, `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12, so the suite would not run until I fixed it. That cost about 40 minutes and the fix should go in with the UTC change.

Should I spend the hour auditing the 23 importers and then open the UTC PR, or open the PR now and audit during review?
