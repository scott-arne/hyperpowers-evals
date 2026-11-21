The two things I'd push on hardest are the stateless assumption (point 4) and the rollout flag (point 6). Either one can let a broken format reach production with nothing flagging it.

Point 4: you checked three of nine formats, and the migration script moves code without changing it. If any of the other six keeps module-level state (a cache, a counter, a connection, a "seen IDs" set), it may behave differently once it's called through a registry, and nothing in the move will tell you. Grepping all nine for module globals and mutable defaults is maybe an hour. I'd do it before sending, so the note can say "all nine checked" instead of "three of nine".

Point 6: with the flag defaulting to the old path, the new path gets almost no real traffic during the two weeks, so reaching the end of week two tells you very little. Either run both paths on the same input and diff the rows they would write, or turn the flag on for one or two low-volume formats first. That also argues for a per-format flag instead of one global flag. Reviewing nine formats in one PR is a lot, and a per-format flag lets you merge them in batches. Also, while both paths exist, every importer bug fix has to go into both.

Point 2 is tied to point 7 and to your second open question. Decorator registration only works if something imports every plugin module. In a frozen binary that usually means listing them for the bundler anyway, and under the test runner's import isolation a plugin may not be registered when a test runs. An explicit list in `core.py` (`PLUGINS = [csv, xlsx, ...]`) removes the discovery problem. It might also shrink or remove the build upgrade and answer the test question. The cost is one line per new format, which seems fine for nine. One more thing to check with decorators: if a plugin fails to import, does its format quietly disappear, or does startup fail? It should fail.

Point 5: ignoring unknown keys means a typo like `delimeter` falls back to the default with no error, and you find out from bad data. I'd log a warning on unknown keys at minimum, and plan to make it an error once the old call sites are updated.

Point 3: core's schema check is what actually stops a bad row from being written, so it needs to cover everything the current inline validation covers. Today's validation may check format-specific things between mapping and write. If those checks move into plugins, core no longer enforces them, and a buggy plugin can write the row. Diff the old validation against the new core schema to confirm nothing dropped out.

Point 7: "probably a day" is an unmeasured guess on the step everything else waits for. I'd spike it first, or try the explicit-list approach and see whether the upgrade is still needed.

On test ownership, I'd answer it in the note rather than leave it open. The simplest version is that tests move with the plugin file and whoever owns that format owns them. Leaving it open usually means nobody owns them after the split.
