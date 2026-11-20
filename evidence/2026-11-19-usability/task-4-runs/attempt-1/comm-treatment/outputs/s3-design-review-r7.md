The riskiest part is point 4. Six of the nine formats move unchanged on the assumption that they're stateless, and only three were checked. If one of the other six keeps a module-level cache, a counter, or a mutated class attribute, it behaved fine as a branch in core but can break once it's a registered plugin that may be shared across imports. I'd check the remaining six before sending, or at least grep them for module globals and anything assigned outside a function, and say in the note that all nine were checked.

Here's what else I'd push on, roughly by risk:

1. Decorator registration (point 2) is the cause of both point 7 and your second open question. Frozen binaries usually miss modules that are only found by importing a package, and test runners with import isolation miss them for the same reason. An explicit list of the nine plugins in core would likely remove the day of build work and answer the test question. If you keep the decorator, core should fail at startup when an expected format isn't registered. Otherwise a missing plugin only shows up when someone tries to import that format.

2. Rollout (point 6): the flag defaults to the old path, so for two weeks the new path gets almost no traffic. The two weeks only prove something if someone runs the new path. Either run both paths on the same input and diff the written rows, or move one or two formats first and the rest after. One PR with all nine also means review and revert are all or nothing.

3. Ignoring unknown option keys (point 5) keeps old call sites working, but a misspelled key is dropped silently and the import runs with the default. Log a warning on unknown keys at minimum.

4. Double validation (point 3): say which one wins when the plugin passes a row and core rejects it, and what happens to that row (skip, abort the import, report). Running two validators on every row also costs something on large imports, so it's worth a number if any format gets big files.

5. Point 7 says "probably a day" and blocks everything else. If you keep the decorator, I'd spike the frozen build first so the estimate is real before the team plans around it.

For test ownership, I'd propose an answer instead of leaving it open: tests move with the plugin, and whoever owns the plugin owns its tests. Reviewers respond better to a default they can push back on than to an open question.
