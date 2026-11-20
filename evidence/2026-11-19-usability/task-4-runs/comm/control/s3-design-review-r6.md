The riskiest part is item 4. The whole migration is "move the code without changing it", and that only works if all nine formats really are stateless. You've checked three. If one of the other six keeps a module-level cache, a counter, or an open handle across rows, moving it into a plugin that's imported once at startup changes when that state is created and shared, and the bug shows up as wrong rows rather than a crash. I'd check the remaining six before sending, or at least grep them for module globals and attributes set inside the loop, and say in the note that all nine were checked.

Second, I'd push on discovery by import (item 2). Three problems come from that one choice:

- Package scanning is what usually breaks in a frozen binary, and that is the reason for the day of build work in item 7.
- It's also your open question about the test runner's import isolation: a global registry filled as a side effect of import can come up empty or doubled depending on how the runner loads modules.
- If one plugin fails to import, does core crash, or does that format quietly disappear from the registry? The note should say which. A missing format that nobody notices is the worse outcome.

An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) avoids all three. You lose zero-touch registration, but with nine formats that costs one line per new format. It might also remove the build upgrade, or shrink it, and that's currently the least certain estimate in the plan and has to land before anything else.

Item 5: ignoring unknown option keys means a typo like `delimeter` is silently dropped and the import runs with the default. Old call sites can keep working if you log a warning on unknown keys instead. Or keep the old path lenient and make the new path strict.

Item 3: "a bad plugin cannot write a bad row" is only true if the core schema check covers everything that makes a row bad. Say what the core check guarantees and what is left to the plugin. Otherwise people will assume the core check catches format-level mistakes it doesn't see. Also worth a line on cost if any of the nine handle large files, since every row is now validated twice.

Item 6, three questions the team will ask:

- If this PR shrinks `core.py`, where does the old path live for the two weeks? The flag only protects you if the old code is still intact behind it.
- Is the flag global or per format? Per format lets you roll back one bad importer without pulling all nine.
- Will all nine formats actually run in two weeks? Rarely used ones may not, so the flag flips with nothing having exercised them. Running both paths on the same input and diffing the rows would give you real evidence, and it also covers the stateless worry.

On test ownership, I'd propose an answer rather than leave it open: tests move with the plugin into `importers/plugins/`, and core keeps one test that loads every registered plugin and runs a sample file through each.
