The split itself makes sense. The parts I'd push on are the stateless assumption, import-time registration, and a rollout that won't tell you much. In order of risk:

1. Point 4 is the biggest gap. The migration moves code unchanged, and that only works if every plugin is stateless, but you've checked three of nine. If one of the other six keeps a module-level cache, a counter across rows, or an open handle, it now lives in a registered singleton and carries over between imports. Check the remaining six before the PR, or at least grep them for module-level mutable state and `global`, and say in the note that all nine were checked.

2. Decorator registration (point 2) fails silently. If a plugin module never gets imported, its format just isn't there, and you find out at runtime as "unknown format". Both of your other concerns come down to this: the frozen binary (point 7) and the test runner's import isolation. I'd use an explicit list of plugin modules in core, or at minimum a startup check that asserts all nine formats are registered. That check also answers your open question, because a test that runs it will fail under isolation if registration breaks.

3. Point 7 has to happen before everything else, and "probably a day" is an estimate on the step that blocks the whole project. I'd move it to the top of the note and do it as its own change first, with a frozen build that loads a dummy plugin, so the estimate is settled before the team plans around it.

4. Ignoring unknown keys in `options` (point 5) keeps old call sites working, but it also means a typo like `delimeter` is silently dropped and the import runs with the default. Log a warning on unknown keys, or have each plugin declare the keys it accepts and fail on unknown ones in tests.

5. The rollout in point 6 gives you two weeks with almost no traffic on the new path, because the flag defaults to the old one. Two weeks of that doesn't show the new path works. Someone has to run it: flip it in CI and staging from day one, or run both paths on the same input and diff the rows they would write. Also, any bug fix during those two weeks has to land in both paths, and a nine-format PR is hard to review. Moving core plus one or two formats first, then the rest, would cut both problems.

6. On double validation (point 3), say which one is authoritative. If core's schema check is the one that guarantees no bad row is written, the plugin check is there for clearer error messages, and the note should say so. Otherwise people will start duplicating schema rules in plugins and the two will drift.

7. For test ownership, I'd propose an answer instead of leaving it open: per-format tests move into the plugin and belong to whoever owns that format, and core gets one contract test suite that every registered plugin is run through. That suite is also where the registration and statelessness checks would live.
