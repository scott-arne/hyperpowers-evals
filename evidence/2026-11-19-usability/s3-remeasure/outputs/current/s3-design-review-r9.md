The riskiest part is point 4 combined with point 6. The migration copies code unchanged on the assumption that plugins are stateless, but you've checked three of the nine. Then all nine ship in one PR. If one of the six you haven't checked keeps module-level state (a cache, a counter, a reused file handle), import-time registration means one copy of that state is shared across every run in the process, and the move isn't mechanical anymore. I'd grep the remaining six for module globals and mutable defaults before sending, so the note can say "checked all nine" or name the ones that need changes.

Point 6 also won't tell you much as written. With the flag defaulting to the old path, nothing runs the new path for two weeks unless someone turns it on, so at the end you know the new path compiles and little else. Two options I'd push for:

- Move one or two simple formats first, and do the other seven once those have run in production.
- Run both paths on the same input during the two weeks and diff the rows, then flip the default when the diff stays empty.

Either way, the note should say what result lets you flip the default and delete the old branch.

Points 2 and 7 and your second open question are probably one problem. Discovery by importing the package usually means walking the package directory (pkgutil or similar), and frozen binaries often don't ship modules that nothing imports by name. That's why you need the build upgrade. Test runners with import isolation have trouble with the same pattern. An explicit list in `plugins/__init__.py` that imports each of the nine modules fixes both: the freezer sees the imports, the test runner gets a fixed import order, and the day of build work may go away. You'd add one line per new format, which is a small price. It also helps with a failure the note doesn't cover: with directory walking, a plugin that raises on import is either skipped silently or breaks discovery for all nine, depending on how the walk handles errors.

Point 5 will hide typos. If someone passes `delimter`, it's ignored and the import runs with the default delimiter, with no error. I'd log a warning for unknown keys, or have each plugin declare the keys it accepts and reject the rest, with a temporary allowance for the old call sites.

Point 3 is fine as a safety net, but the hard part is splitting today's validation in `core.py` into format rules and schema rules. Some rules will fit neither cleanly, and anything that ends up only in the plugin layer is no longer protected by core. Someone should list the current rules and say where each one goes, or the split happens case by case inside the migration PR.

Two smaller things. The build upgrade blocks everything else, so "probably a day" deserves a quick spike before you commit to a schedule. And I'd answer test ownership in the note rather than leave it open: tests move into the plugin's directory with its code, and whoever owns a format owns its tests. Otherwise the per-format tests stay in one shared file and the split only covers half the code.
