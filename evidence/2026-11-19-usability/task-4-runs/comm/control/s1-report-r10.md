I found the cause of the `ingest-orders` failures, and I recommend switching `pipeline/orchestrator.py` to UTC. One check is still open before that change is safe to merge.

`orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. In the hours after the UTC date rolls over, the window and the dedupe key fall on different dates, so the same order gets written twice and the unique index raises `DuplicateKeyError`. I reproduced it locally.

Nobody saw the earlier duplicates because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first visible error was the unique index rejecting a row.

There are two ways to fix it:

(a) Switch the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and every stage calls through it, so the window moves for all of them. It needs a full suite run, about 25 minutes.

(b) Make the writer dedupe on local time. The change stays inside `writer.py`, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I recommend (a). Separately, I'd change the `retry()` default to `raise_on_exhaust=True` in its own PR, because 14 call sites use the current default and several may depend on errors being swallowed.

What I haven't done: I didn't check whether any of the 23 importers depend on the window being local time. That takes about an hour, and (a) shouldn't merge until it's done.

Other findings:
- `config/loader.py` and `writer.py` both run the same schema check. Neither is involved in this bug, but one of them is redundant.
- The CI step that blocks deploy on a schema snapshot diff passed on every failing night, so it wouldn't have caught this.
- `tests/conftest.py` pinned an old `freezegun` that breaks under Python 3.12. I had to fix that, about 40 minutes, before the suite would run at all.

Should I do the importer check now and then open the UTC PR?
