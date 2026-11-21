The split itself makes sense. I'd push hardest on the stateless assumption and the one-PR rollout, because both decide whether the migration is as mechanical as the note says.

1. Stateless plugins (point 4). The migration copies code unchanged, and that only works if none of the nine formats keep state: module-level caches, counters, a parser object reused across files, anything set up on the first row. You've checked three. If one of the other six does keep state, moving it out of core changes its behavior and the "without changing it" claim fails. I'd check all nine before sending, or at least grep them for module globals and mutable defaults and say in the note what you found.

2. One PR, flag off for two weeks (point 6). With the flag defaulting to the old path, the new path gets almost no real traffic during those two weeks, so reaching the end of them tells you little about whether it works. Meanwhile any format bug fix has to land in both paths. Options: move one or two simple formats first and the rest after, or run both paths on the same input in CI or staging and diff the rows they write. Either gives you actual evidence before the flag flips.

3. Decorator registration and the frozen binary (points 2 and 7, plus your second open question). Discovery by importing the package is the part most likely to break in a frozen build and under the test runner's import isolation, and those are the two problems the note already flags. An explicit list of plugin imports in `plugins/__init__.py` (or a plain dict in core) would make both work without relying on discovery, and might shrink or remove the build upgrade. It costs one line per new format. I'd want the team's view on that before anyone spends the day on the build.

4. Unknown option keys ignored (point 5). This keeps old call sites working, but it also means a typo like `delimter` is dropped silently and the import runs with the default. I'd log a warning on unknown keys, or have each plugin declare its accepted options so core can reject the rest after the flag period.

5. Validation in two places (point 3). Two questions the team will ask: when plugin and core disagree, which error does the user see, and what does the second pass cost per row on the largest format? Also, core's schema check only stops bad rows that violate the schema; a plugin that maps a field to the wrong column with a valid type still writes. That's fine, but the note shouldn't promise more than that.

6. The build upgrade estimate (point 7). Everything waits on it, and "probably a day" is a guess. If you keep import-time discovery, I'd timebox a spike on it before committing to the plan.

7. Test ownership. I'd answer this in the note rather than leave it open: tests move with the plugin file, and whoever owns the format owns them. Otherwise the first plugin bug after the split has no one to fix its test.
