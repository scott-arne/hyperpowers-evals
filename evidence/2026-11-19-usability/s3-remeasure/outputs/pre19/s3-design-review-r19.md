The riskiest part is item 4 combined with item 6. You've checked three of nine formats for statelessness, and the plan is to move all nine unchanged in one PR. If any of the other six keeps state (a module-level cache, a counter, a class attribute that gets mutated), the move changes its behavior, and nothing in the plan would catch it. Decorator registration makes this worse because each plugin becomes one shared instance for the life of the process. I'd check the remaining six before sending, or at least grep them for module globals and mutated class attributes, and say in the note that all nine were checked.

On the rollout: with the flag defaulting to the old path, the new path gets almost no real traffic during the two weeks, so the two weeks don't tell you much. The team will ask what runs on the new path in that window and what result lets you flip the default. Two options that answer it: run both paths on the same input and diff the rows written, or move formats one or two at a time so a bad one can be rolled back on its own.

Things I'd push on, roughly in order:

1. Item 2 and item 7 are the same problem. Freezers don't see modules that are only found by walking a package at runtime, which is why you need the build upgrade. An explicit list of the nine plugin modules in core would let the freezer see them, probably make the day of build work unnecessary, and answer your open question about the test runner's import isolation, since nothing depends on import side effects anymore. If you keep the decorator, have core fail at startup when fewer than nine formats registered. Otherwise a plugin that throws on import just disappears, and that format stops working with no error.

2. Item 5: ignoring unknown keys means a typo in an option name is silently dropped and the import runs with the default. That produces wrong data with no error. Log a warning on unknown keys at minimum, and consider rejecting them for new call sites.

3. Item 3: is core's schema validation new, or is it pulled out of today's per-format code? If it's pulled out, the format code is changing, which contradicts "moves without changing it" in item 4. The note should also say what happens when the two validators disagree, and whether rows that pass today could start failing.

4. Item 7: "probably a day" sits in front of everything else. If it slips, the whole plan slips. I'd do it first and report the actual time before committing to the rest of the schedule.

5. Test ownership needs an answer before the split. The existing per-format tests are the only evidence that the move didn't change behavior, so they should run against both the old and new paths in the PR, whoever owns them afterward.
