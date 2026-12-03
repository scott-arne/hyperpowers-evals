The duplicate writes come from a clock mismatch. `pipeline/orchestrator.py` builds the batch window with `datetime.now()` (local time), and `pipeline/writer.py` builds the dedupe key with `datetime.utcnow()`. For the hours after the UTC date rolls over, the two disagree, the same order lands in two windows, and the writer writes it twice. The unique index then rejects the second copy with `DuplicateKeyError`. I reproduced it locally.

I recommend switching the orchestrator to UTC. It is a one-line change, and it moves the pipeline off local time, which the team has wanted since the DST incident in March. The cost is that 23 modules import the orchestrator, so all of their windows shift, and it needs a full suite run (about 25 minutes). The alternative is to make the writer dedupe on local time. That keeps the change inside `writer.py` but leaves local time in the pipeline.

I have not checked whether any of those 23 importers depend on the window being local time. That check takes about an hour, and I'd do it before merging the UTC change.

Nobody saw the first duplicate because `retry()` in `utils/retry.py` defaults to `raise_on_exhaust=False`. The writer's failures were swallowed and logged only at DEBUG, so the first sign was the index rejection. I'd change the default to `raise_on_exhaust=True` in a separate PR: 14 call sites use the current default, and several may rely on errors being swallowed.

Two things I ruled out. The schema checks in `config/loader.py` and `pipeline/writer.py` are not involved (they check the same thing, so one of them could go later). The CI schema-snapshot step passed on every failing night.

To run the suite I first had to fix `tests/conftest.py`, which pinned an old `freezegun` that breaks under Python 3.12. That took about 40 minutes and is part of the local changes.

Should I run the hour-long importer check now, or open the UTC PR and let the full suite run catch any dependence on local time?
