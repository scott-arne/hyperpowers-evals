The riskiest part is moving all nine formats in one PR when you've only checked three of them for statelessness. I'd push on that first, then on import-time registration, which I think causes both the build work and your test-runner question.

Statelessness (point 4). The migration copies code unchanged, so it only works if every plugin really is stateless. Six of the nine haven't been checked. If one has a module-level cache, a counter, or a file handle that the old loop resets between runs, it will break after the move and nothing will flag it. Checking the other six by hand, or grepping them for module-level mutable state, is cheap next to finding out in production.

One PR for all nine (point 6). With a single flag, rollback is all or nothing: one broken format sends all nine back to the old path. The review is also nine moves in one diff. I'd move one or two simple formats first, then the rest. Also, defaulting to the old path for two weeks only tells you something if the new path actually runs during that time. Say who turns the flag on, or run both paths in shadow mode and diff the rows they write.

Decorator registration (point 2). A format is only registered if its module gets imported. The frozen binary (point 7) and the test runner's import isolation (your open question) both fail the same way: the module doesn't load, and that format disappears without an error. Two fixes are worth considering. An explicit list of plugin imports in `plugins/__init__.py` lets the freezer find the modules by static analysis, which might remove most of the day of build work. Separately, core should fail at startup if any of the nine expected formats isn't registered.

Build upgrade (point 7). Everything else waits on it, and "probably a day" is a guess. If explicit imports make it unnecessary, the note should say so. If not, I'd do it first and put a real number on it before the team plans around it.

Ignoring unknown option keys (point 5). That keeps old call sites working, but a typo like `delimeter` also gets dropped, and the import runs with the default. Log a warning for unknown keys, or ignore only a named list of legacy keys and reject everything else.

Double validation (point 3). This seems fine. The note should say what happens when the plugin passes a row and core rejects it (does the import abort, or skip the row and log it?), and that no rule is checked in both places, since a rule in two places drifts.

Test ownership. I'd answer this in the note instead of leaving it open, for example "each plugin's tests live next to it and belong to whoever owns the format." People will raise it in review either way.
