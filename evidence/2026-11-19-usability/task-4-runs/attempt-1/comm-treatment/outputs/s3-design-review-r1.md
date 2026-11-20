The riskiest part is point 4. The whole migration is "move the code without changing it," and that only holds if all nine formats are stateless. You've checked three. If one of the other six keeps a module-level cache, counts rows across calls, or buffers a multi-line record between iterations, that format needs a rewrite instead of a move, and you'd find out mid-PR. I'd check the remaining six before sending this (grep for module globals and mutated class attributes is a quick first pass), and say in the note that all nine were checked.

What I'd push on, in order:

1. Discovery by importing the package (point 2) is the cause of point 7 and of your second open question. Decorator registration only fires for modules that actually get imported, so core has to walk `plugins/` with something like `pkgutil.iter_modules`. Frozen binaries usually don't bundle modules nothing imports statically, and walking the package often returns nothing inside the bundle. Test runners with import isolation can also end up with an empty or duplicated registry. An explicit list in `plugins/__init__.py` that imports all nine modules avoids all three problems: the freezer sees the imports, tests get a predictable registry, and the build upgrade may not be needed at all. Worth checking before you spend the day on point 7.

2. Point 7 is a day of build work, estimated as "probably," and everything else waits on it. If you keep dynamic discovery, I'd timebox a spike on the build first and put the result in the note, since a bad estimate here moves the whole schedule.

3. Point 6 puts all nine formats in one PR behind a flag that defaults to the old path. With the default off, nothing in production runs the new path for two weeks, so the two weeks give you no evidence about it. Meanwhile any fix to core during that window has to land in both paths. I'd move one or two simple formats first, turn them on, and move the rest in follow-up PRs. A per-format flag would also let you roll back one bad format without reverting all nine.

4. Ignoring unknown keys in `options` (point 5) means a typo like `skip_heder` silently does nothing, and the import runs with defaults. At minimum log a warning for unknown keys. Better: each plugin declares the keys it accepts, and core warns on the rest.

5. Point 3 overstates what double validation buys. Core's schema check stops rows with the wrong shape. A plugin that maps fields wrongly still writes rows that pass the schema. That's fine as a design, but "a bad plugin cannot write a bad row" will get challenged; "cannot write a row that violates the schema" is accurate.

On the open questions: I'd propose an answer instead of leaving test ownership open, for example that per-format tests move with the plugin into `tests/plugins/<format>` and whoever owns the format owns its tests. The import-isolation question goes away if you take the explicit registry from item 1.
