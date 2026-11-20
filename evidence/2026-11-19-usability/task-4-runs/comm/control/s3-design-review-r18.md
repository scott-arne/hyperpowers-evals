The riskiest part is point 4 combined with point 6. The whole move rests on "plugins are stateless", which you checked for three of nine formats, and then all nine ship together in one PR. If one of the six unchecked formats keeps anything between rows (a module-level cache, a running counter, a buffer for multi-line records), copying its code unchanged into a registered plugin can change its output without any error. I'd push on these:

1. Check the other six before sending, or have the migration script list every module-level variable and mutable default it moves, so the team can see the stateless claim was checked. Better still, run every format's fixtures through both the old and new paths and diff the written rows. That gives you per-format evidence that the move didn't change behavior.

2. Decorator registration at import time causes both your point 7 and your second open question. Frozen binaries usually can't scan a package for submodules, and test runners with import isolation can import a plugin twice or not at all, so it registers twice or not at all. An explicit list in `plugins/__init__.py` that imports all nine by name avoids both problems and may make most of the build upgrade unnecessary. Whatever you choose, a plugin that fails to import should stop startup with an error. As written, it would just be missing from the registry, and the first sign would be "unknown format" in production.

3. Ignoring unknown keys in `options` means a typo like `delimeter` is dropped silently and the import runs with the default. Old call sites would still work if unknown keys logged a warning, or if each plugin declared the keys it accepts and core warned on the rest.

4. A flag that defaults to the old path for two weeks only tests the new path where someone turns it on. Say who turns it on and against what data. Otherwise the two weeks pass and the first real traffic arrives when the default flips. A flag per format (or moving formats in batches) would also let you roll back one format instead of all nine. Also say that any bug fix to the old path during those two weeks has to go into the plugin as well.

5. Running validation twice is fine for safety, but say which rule wins when the plugin's format rules and core's schema rules disagree, and whether the plugin-side check is required or optional. Core's check is the one that actually stops bad rows, so the note should say that directly.

6. "Probably a day" for the build upgrade is the least certain estimate in the note, and nothing else can start until it's done. I'd either spike it before sending the note or call it out as unknown. If you switch to explicit imports (point 2), check whether it's still needed at all.

The test ownership question needs an answer in the note rather than staying open. Once core no longer has per-format branches, nobody will notice a format's tests rotting unless they have a named owner, and the diff harness from point 1 is a natural thing for that owner to keep.
