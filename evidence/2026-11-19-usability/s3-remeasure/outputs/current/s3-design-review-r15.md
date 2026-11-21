The riskiest part is point 4. The migration moves code without changing it, and that is only safe if all nine formats really are stateless. You've checked three. If any of the other six keeps a module-level cache, a counter, or an open handle, registering it once at import time means every import shares that state, and the "mechanical move" stops being mechanical. Checking the other six before you send this is maybe an hour, and it either confirms the plan or changes it.

The other things I'd push on, roughly in order:

1. Import-time registration (point 2) breaks exactly where you already expect trouble: the frozen binary (point 7) and the test runner's import isolation (your open question). The failure mode is quiet. If a plugin module fails to import or never gets imported, its format is simply missing from the registry, and nothing errors until someone tries that format. I'd consider an explicit list of plugin modules in core instead of package discovery. That turns a missing format into an ImportError at startup, and it may also shrink the build work in point 7, since the freezer can see a plain import.

2. Ignoring unknown keys in `options` (point 5) keeps old call sites working, but it also means a typo like `delimeter` is silently dropped and the import runs with the default. Someone gets wrong rows and no error. Logging a warning on unknown keys, or ignoring only a named list of legacy keys and rejecting the rest, keeps compatibility without hiding mistakes.

3. The two-week flag (point 6) only produces evidence if something runs the new path during those two weeks. With the default on the old path, nobody will. Either run both paths on real inputs and diff the written rows, or flip the flag on in staging or for one team from day one. I'd also make the flag per format, so one broken plugin doesn't force rolling back all nine.

4. One PR for all nine formats is a large review, and reviewers will skim the parts that look like moved code, which is where a stateful plugin would hide. Moving one or two formats first would exercise the registry, the build change, and the test setup on a small diff.

5. Point 7 is on the critical path and "probably a day" is soft. I'd split it into its own PR that lands first, so a build surprise doesn't stall the plugin PR and the schedule doesn't depend on that one-day guess.

6. For double validation (point 3), say which rules live where and what happens when they disagree, for example a plugin accepting a row that core's schema check rejects. Otherwise the two layers drift and people start relaxing whichever one is in their way.

On the open questions, I'd propose an answer for test ownership instead of leaving it open (tests move with the plugin file, owned by whoever owns that format), so the team is reacting to a default. The import-isolation question you can answer with a quick spike before sending, and its result feeds directly into item 1.
