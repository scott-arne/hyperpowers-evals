The riskiest part is item 4. The migration moves code unchanged on the assumption that every plugin is stateless, and only three of nine have been checked. If any of the other six keeps module-level state (a cache, a counter, an open file handle, a lookup table built on first call), moving it under a shared loop can change behavior, and the "mechanical move" claim falls apart. I'd check all nine before sending, or at least grep them for module-level mutable variables and `global`, and say in the note that it's been done.

The rest, roughly in the order I'd push on them:

1. Rollout (item 6). With the flag defaulting to the old path, the new path gets almost no real traffic during the two weeks, so reaching the end of the two weeks without problems doesn't tell you much. Either run both paths on the same input and diff the output rows for those two weeks, or move formats in a few smaller PRs starting with the three you've already checked. One PR with all nine also means a problem in one format blocks or reverts the other eight.

2. Import-time registration (item 2). Discovery by importing the package is the cause of both the frozen-binary work in item 7 and your open question about the test runner. It also means a plugin that fails to import just doesn't register, and that format quietly disappears. An explicit list of plugins in core (or entry points) avoids all three. If you keep the decorator, core should fail loudly when an expected format isn't registered.

3. Ignored unknown option keys (item 5). Old call sites keep working, but a typo like `delimeter` is silently dropped and the import runs with the default. I'd at least log a warning for unknown keys, and have each plugin declare the options it accepts.

4. Double validation (item 3). Core's schema check stops rows that are malformed, but a plugin can still write a row that passes the schema and is wrong (wrong field mapped, wrong date format parsed). "A bad plugin cannot write a bad row" overstates it; "cannot write a row that violates the schema" is accurate. The note should also say which check wins when plugin rules and core rules disagree.

5. The build upgrade (item 7). Everything depends on it, and "probably a day" is a guess. I'd land it as its own PR first, so the team is reviewing the split on top of a build that already works. If you switch to an explicit plugin list, this step may get smaller.

6. Test ownership. Decide it in the note rather than leaving it open. If the per-format tests move with the plugins and nobody owns them, they'll be the first thing to rot after the split.
