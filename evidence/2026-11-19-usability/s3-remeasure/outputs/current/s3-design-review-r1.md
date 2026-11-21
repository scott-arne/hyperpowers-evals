The riskiest part is point 4. The whole migration is described as moving code without changing it, and that only holds if all nine formats are stateless. You've checked three. If any of the other six keeps a module-level cache, a counter, or a connection between rows or runs, then moving it into a plugin that core imports once changes when that state gets created and who shares it. I'd check the remaining six before sending, or say plainly in the note that six are unverified. Someone on the team will ask.

Next I'd push on import-time registration (point 2). Three of your problems come from it:

- If a plugin raises on import, its format silently isn't registered, and you find out when a user's import fails with "unknown format".
- Point 7: freezers find modules by following import statements, so a package that's only discovered by scanning is exactly what goes missing from the frozen binary.
- Your open question about the test runner's import isolation is the same issue again.

An explicit list of plugins in core (one import line per format) fixes all three. Adding a format then means one extra line in core, which is still far less than a branch. It might also remove the need for the build upgrade, which would take a day off the plan and drop a prerequisite that blocks everything else. Worth checking before you commit to that day.

Point 5: ignoring unknown keys means a typo like `encodng` is dropped without a word and the import runs on defaults. That's a wrong-data bug nobody sees. Keeping old call sites working doesn't require that. Log a warning on unknown keys, or have each plugin declare the options it accepts and warn on anything else.

Point 6: with the flag defaulting to the old path, the two weeks only tell you something if somebody actually runs the new path. Say who flips it, on which imports, and what result lets you make it the default. Also, for those two weeks any bug fix in a format has to go into both the old branch and the new plugin. I'd move one or two formats first (one of the three you've checked, plus one you haven't) and do the rest after that lands cleanly. Nine formats in one PR is also a hard review.

Point 3 is fine as a safety check. Spell out that core's schema check is the one that guarantees nothing bad gets written, so nobody later deletes it as duplicate work.

For the tests question, I'd propose an answer instead of leaving it open: each format's tests move with its plugin and belong to whoever owns that format, and core keeps one test that runs every registered plugin through the write path. That test also catches a plugin that failed to register.
