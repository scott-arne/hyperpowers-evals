The biggest risk is point 4. Six of the nine formats are moving on an assumption nobody has checked, and the rest of the plan depends on it. I'd also push on dropping decorator discovery, since that one change answers an open question and may remove the build work. In priority order:

1. Statelessness (point 4). If any of the six unchecked formats keeps module-level state (a cache, a counter, a connection or file handle, a dict filled on first call), moving its code unchanged won't be a safe mechanical move. The bug may only appear when two imports run in one process. Check all nine before the migration script runs. Grepping each format's code for module-level assignments and `global` takes about an hour and turns the assumption into a fact.

2. Discovery by importing the package (points 2 and 7, and the second open question). Walking a package to find plugins is the part that usually breaks in frozen binaries, and it's also what test runners with import isolation tend to break. An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) avoids both problems. It might also make the build upgrade unnecessary, or at least shrink it. Adding a tenth format would then mean one extra line in core, which is still far better than adding another branch today. If you keep the decorators, settle the test-runner question before the PR, not after.

3. The build upgrade (point 7). "Probably a day" is the first step, and nothing else can start until it's done. Either time-box it or try the explicit list first and see whether you still need the upgrade.

4. Ignoring unknown option keys (point 5). A typo like `delimeter` will be silently dropped and the import will run with the default. That gives you wrong data and no error. Log a warning on unknown keys, or reject them for every caller except a known list of old call sites.

5. One PR for all nine (point 6). Reviewers can't check nine moves at once, and the flag rolls back all nine or none. Move one or two formats first, ideally ones you checked by hand, then do the rest. Also decide in advance what flips the default after two weeks. If the old path stays the default, the new path gets almost no real traffic in that window, so two quiet weeks won't tell you much. A per-format flag, or turning the new path on for internal imports, would give you actual evidence.

6. Validating twice (point 3). It's fine as a safety net, but say which check runs first and whose error the user sees when both fail. Otherwise the same bad file can produce two different error messages depending on the format. For large imports, measure what the second pass costs.

7. Test ownership (first open question). Answer this before merge. Otherwise the per-format tests end up in plugins/ with no owner, and the first plugin change that breaks one gets the test skipped.
