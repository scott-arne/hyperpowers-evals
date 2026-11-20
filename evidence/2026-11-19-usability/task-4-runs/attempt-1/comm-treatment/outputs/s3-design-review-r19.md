The two things I'd push on hardest are the stateless assumption in point 4 and the rollout in point 6. Together they mean six unchecked formats ship at once, and the two weeks behind the flag may never run them.

Point 4: the migration copies code unchanged on the assumption that plugins hold no state, and you've checked three of nine. If one of the other six keeps a module-level cache, a counter, or a "last header seen" variable, moving it into a plugin that core imports once and reuses can change its output with no error. Checking the remaining six is cheap (grep for module-level assignments and `global`, then read anything that turns up). I'd do that before sending, so the note can say "all nine checked" instead of "three".

Point 6: with the flag defaulting to the old path, the new path only runs when someone switches it on. Unless something does that, two weeks from now you know the old path still works and nothing about the new one. Options, roughly in order of how much they'd reassure me:
- Run both paths on the same inputs during the two weeks and diff the rows they write.
- Move one or two simple formats first, then the rest once the first ones have run in production.
- At minimum, name who turns the flag on, where, and what they check.

A single PR for all nine also means one revert undoes all nine if one format breaks.

Point 7: the build upgrade has to land before anything else, and "probably a day" is a guess. I'd spike it first. It may also be avoidable: package scanning (`pkgutil.iter_modules` or similar) is what usually breaks in frozen binaries. If `plugins/__init__.py` imports each plugin module by name, the freezer sees ordinary imports and finds them. That same explicit list probably answers your open question about the test runner, because registration no longer depends on what happens to have been imported. You'd add one import line per new format, which seems a fair price.

Point 5: ignoring unknown keys keeps old call sites working, and it also means a typo like `delimeter` silently falls back to the default. I'd log a warning on unknown keys, or have each plugin declare the options it accepts and let core warn on the rest.

Point 3: two validation passes is reasonable. Say which one wins when they disagree, and whether the plugin pass can reject a row that core would accept (I assume yes, but the note doesn't say). Format rules and schema rules will also overlap in places, and those overlaps will drift apart over time.

On test ownership: I'd settle it in this note. The PR has to move or rewrite the per-format tests, so whoever reviews it needs to know who maintains them afterwards.
