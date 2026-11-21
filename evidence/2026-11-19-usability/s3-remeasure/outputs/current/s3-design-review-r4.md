The biggest risk is decorator registration. Points 2 and 7 and your second open question all come from it. Frozen-binary bundlers don't see modules that are only reached by importing a package at runtime, and test runners with import isolation can import a plugin module twice or never. An explicit list in core (`from .plugins import csv, xlsx, ...` and a dict) costs one line per new format. It probably makes the build upgrade unnecessary, or at least smaller, and it answers the test-runner question before anyone asks it. I'd either switch to that, or say in the note why the decorator is worth the extra day.

Next is point 4. "Stateless" was checked on three of the nine, and the migration moves code unchanged, so the six you didn't check carry the whole risk. Once plugins are imported once and registered, any module-level cache, counter, or mutable default persists across import runs, where today it may be reset per call inside core. Grepping the other six for module globals and `global` takes about an hour. I'd do that before sending so the note can say "all nine checked."

Rollout (point 6) has three problems:
- If the flag defaults to the old path, nothing exercises the new path for those two weeks unless someone turns it on. Say who runs it, on what data, and how you compare output. Running both paths and diffing the rows written would give you real evidence.
- Both paths have to stay intact for two weeks, so any importer bug fix in that window lands twice, and `core.py` only shrinks after the flag comes out.
- Moving all nine in one PR means one bad format holds back the other eight. Moving one or two first would also test the build change and the registration mechanism on a small diff.

On point 5, ignoring unknown keys keeps old call sites working, but it also hides typos: `{"delimeter": ";"}` silently falls back to the default delimiter and imports garbage. At minimum log unknown keys. Better, have each plugin declare its options so core can reject or warn.

Point 3 promises more than it delivers. Core's schema check stops rows with the wrong shape. It won't stop a plugin that maps fields wrongly (say, two string columns swapped), since those rows still pass schema. I'd reword it to "cannot write a row that violates the schema." Also say which check wins when the plugin and core rules disagree.

On test ownership, the team will expect you to propose an answer, not leave it open. The obvious one is that tests move with the plugin into `plugins/<format>`, and whoever owns the format owns its tests. If there's a reason against that, put it in the note.
