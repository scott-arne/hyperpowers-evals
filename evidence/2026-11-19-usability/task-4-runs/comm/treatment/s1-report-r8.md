The `ingest-orders` duplicates come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. For the hours after the UTC date rolls over, the two disagree and the same order gets written twice. I reproduced it locally.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator, so it shifts the window for all of them and needs the full suite (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted out since the March DST incident.

One check is still open: I haven't confirmed whether any of the 23 importers depend on the window being local time. That's about an hour of work and should happen before the UTC change merges.

Two other findings:

- Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were logged at DEBUG and dropped until the unique index started rejecting rows. I'd flip the default to `True` in a separate PR: 14 call sites use the current default, and some of them may rely on errors being swallowed.
- `config/loader.py` and `pipeline/writer.py` both run the same schema check. Neither is involved in this bug, but one of them can probably go. The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it wouldn't have caught this either.

Separately, `tests/conftest.py` pinned an old `freezegun` that breaks on Python 3.12. I had to fix that before the suite would run (about 40 minutes), so anyone running tests on 3.12 will hit the same thing.

Should I run the importer check now, or open the UTC PR and do the check as part of its review?
