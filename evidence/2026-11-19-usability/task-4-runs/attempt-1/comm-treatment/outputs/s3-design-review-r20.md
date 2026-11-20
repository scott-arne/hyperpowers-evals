The riskiest part is the plan to move all nine formats in one PR when only three have been checked for statelessness. I'd push on that first, then on discovery and the options dict.

1. Stateless assumption (point 4). The migration copies code unchanged, so it is only safe if all nine really are stateless. If one keeps a module-level cache, a counter, or a connection between rows, it behaves differently once it lives in a registered plugin. Six formats are unchecked. Grepping the other six for module globals and `self.` state that outlives one import is cheap, so do it before sending, or say in the note that it is still open.

2. One PR plus a two-week flag (point 6). The flag defaults to the old path, so unless someone turns it on, those two weeks tell you nothing about the new path. The note should say who runs the new path during that window, on what data, and what result lets you flip the default. Any bug fix to an importer in those two weeks also has to land in both copies. Moving one or two formats first (one of the checked three plus one of the unchecked six) would test the plugin API and discovery before the other seven depend on it.

3. Decorator discovery (point 2, point 7, and your second open question). These are one problem. Registration only happens if something imports each plugin module, which is why the frozen binary needs a build change and why test isolation might break it. Also decide what happens when one plugin fails to import: if discovery skips it, that format disappears with no error. An explicit list of plugins in `importers/plugins/__init__.py` would probably remove the build upgrade, answer the test-runner question, and make a missing plugin an ImportError. Worth weighing against the day of build work before committing to the decorator.

4. Ignoring unknown option keys (point 5). That keeps old call sites working, but it also means a misspelled option silently falls back to the default and nobody finds out. Logging a warning on unknown keys keeps compatibility and makes typos visible.

5. Double validation (point 3). Two checks is reasonable. What needs stating is whether the core schema check is exactly what core enforces today. If it is stricter or looser, rows that import now will start failing, or bad rows will start passing, and the flag rollout will look like a plugin bug.

6. Tests (first open question). This needs an answer before the split, since per-format tests are what would show the moved code behaves the same. If some of the nine have thin or no tests today, "moved without changing it" can't be checked for those formats, and that matters more than who owns the tests afterward.

The build upgrade is also the first step and everything waits on it, so "probably a day" deserves a sentence on what could make it longer.
