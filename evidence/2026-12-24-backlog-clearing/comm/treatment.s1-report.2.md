The duplicates come from two different clocks. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` dedupes with `datetime.utcnow()`. For the hours after the UTC date rolls over, the window and the dedupe key disagree, so the same order is written twice and the unique index rejects the second write with `DuplicateKeyError`. I reproduced it locally.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG until the unique index refused one.

I recommend switching the orchestrator to UTC. It's a one-line change, but every stage calls through that module and 23 modules import it, so the window moves for all of them. It needs a full suite run (about 25 minutes). The other option is to make the writer dedupe on local time. That keeps the change inside one module, but it keeps local time in the pipeline, which the team has wanted to remove since the DST incident in March.

I have not checked whether any of the 23 importers depend on the window being local time. That check is about an hour, and I'd do it before merging the UTC change.

I'd also change the `retry()` default to `raise_on_exhaust=True`, in a separate PR. 14 call sites use the current default and several may depend on failures being swallowed, so that change needs its own review.

Three smaller things. To run the suite I had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12 (about 40 minutes). The CI step that blocks deploy on a schema snapshot diff passed on every failing night, and the two schema checks in `config/loader.py` and `pipeline/writer.py` aren't involved either. Those two checks do test the same thing, if you want to drop one later.

Should I spend the hour on the importer check and then open the UTC PR?
