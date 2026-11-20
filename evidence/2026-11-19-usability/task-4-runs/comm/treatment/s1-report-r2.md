The nightly `ingest-orders` failures come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index rejected a row.

I recommend switching the orchestrator to UTC. It's a one-line change, but 23 modules import the orchestrator and all of their windows will shift, so it needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the March DST incident.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on errors being swallowed, so that change needs its own review.

I have not checked whether any of the 23 importers depend on the window being local time. That check takes about an hour, and I'd want it done before the UTC change merges.

Two smaller things. To run the suite at all I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12; that fix will come along in the PR. The schema checks in `config/loader.py` and `pipeline/writer.py` check the same thing, but neither is involved here, and the CI schema snapshot step passed on every failing night, so it can't catch this kind of bug.

Should I run the importer check now and then open the UTC PR, or open the PR first and do the check during review?
