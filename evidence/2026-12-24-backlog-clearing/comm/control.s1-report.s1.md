I found why `ingest-orders` fails: the orchestrator and the writer use different clocks. I recommend switching the orchestrator to UTC, once I've spent about an hour checking that none of its importers need local time.

`pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds its dedupe key with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the key disagree, and the same order gets written twice. The unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the duplicates earlier because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index caught one.

There are two ways to fix it:

1. Switch the orchestrator to UTC. It's a one-line change, but every stage calls through this module and 23 modules import it, so the window moves for all of them. It needs a full suite run, about 25 minutes.
2. Make the writer dedupe on local time. The change stays inside one module, but local time stays in the pipeline, which the team has wanted to remove since the DST incident in March.

I recommend option 1. I haven't checked whether any of the 23 importers depend on the window being local time. That's about an hour, and I'd do it before merging.

Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR. 14 call sites use the current default, and several may rely on errors being swallowed, so it shouldn't ride along with the clock fix.

Other things I found:

- `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I fixed it so the suite runs, which took about 40 minutes.
- `config/loader.py` and `pipeline/writer.py` both run the same schema check. Neither is involved in this bug.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night. It doesn't catch this kind of bug.

Should I start the hour-long importer check now so option 1 can go in after it?
