I'd push hardest on three things: the stateless assumption (4), the rollout (6), and decorator discovery (2), which is also behind your build work and your second open question.

Stateless, 3 of 9 checked. The whole "move code without changing it" plan depends on this. If one of the six unchecked formats keeps a module-level cache, a counter, or an open handle, then importing it once at discovery time means that state now lives for the whole process and carries over between imports. That's a wrong-data bug, not a crash. Before sending, I'd grep all nine for module-level mutable globals, `global`, and `lru_cache`, and say in the note that you did. It's maybe an hour, and it turns an assumption into a checked fact.

Rollout. With the flag defaulting to the old path, the new path gets almost no real traffic in those two weeks, so getting through them proves very little. Meanwhile every importer fix has to land twice. Two options I'd suggest instead:
- Move one or two low-traffic formats first in a separate PR, then the rest.
- Or run both paths on the same input behind the flag and diff the rows they would write. That gives you evidence the move was mechanical, which is what the two weeks is supposed to give you.

Either way, say what turns the flag on: a date, or zero diffs over N imports.

Decorator discovery. Frozen binaries (PyInstaller and similar) don't bundle modules that are only imported dynamically, which is why you need the build upgrade. Test runners with import isolation can hit the same problem, which is your second open question. An explicit list in `importers/plugins/__init__.py` that imports each format by name fixes both: the freezer sees static imports, and tests get the same registry every time. You give up "drop a file in and it registers", but with nine formats and new ones arriving slowly, that's cheap. It might also cut the day of build work, so check before scheduling it as a prerequisite.

If you keep the decorators, decide two things up front: what happens when two plugins register the same name (silent overwrite is the default with a dict), and whether one plugin that fails to import breaks all imports or gets skipped. Skipping quietly means a format disappears from production with no error.

Smaller points:
- Ignoring unknown `options` keys means a typo like `delimeter` silently does nothing. Log a warning on unknown keys, or have each plugin declare its keys. Old call sites still work with a warning.
- Double validation: say which error the user sees when both layers reject a row, and confirm the core schema check actually covers what downstream readers depend on. "A bad plugin cannot write a bad row" only holds as far as the schema goes.
- Test ownership: settle this before the PR, not after. The per-format tests are what show each move left behavior unchanged, so they need to run against both paths during the flag period.
