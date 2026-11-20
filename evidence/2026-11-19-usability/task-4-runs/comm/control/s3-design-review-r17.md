The biggest risk is point 4. The migration only works if all nine formats really are stateless, and you've checked three. If one of the other six keeps state (a module-level cache, a counter carried across rows, a parser that buffers a multi-line record), moving it unchanged into a plugin that's registered once and shared will break it, and you won't find out until that format runs on the new path. I'd check the other six before sending, or at least grep them for module globals and attributes written inside the row loop. Then the note can say "all nine are stateless" instead of assuming it.

Ordered by how hard I'd push:

1. Decorator registration (point 2) causes both point 7 and your second open question. Frozen binaries and isolated test runners both have trouble with "import the package and see what registers." An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) avoids both, may make the build upgrade unnecessary, and costs one line per new format. If you keep the decorator, say why it's worth a day of build work plus the test-runner uncertainty.

2. Ignoring unknown option keys (point 5) means a typo like `delimeter=";"` is silently dropped and the import runs with the default. At minimum log a warning. Better, have each plugin declare the keys it accepts and reject everything else once the old call sites are migrated.

3. Double validation (point 3): is the schema check in core new, or does it already run for every format today? If some schema rules currently live inside the per-format branches, centralizing them could reject rows that import fine now. Also say which error the user sees when both layers reject a row.

4. Rollout (point 6): with the flag defaulting to the old path, the new path gets no real traffic during the two weeks unless someone opts in, so the waiting period proves nothing on its own. Say who turns it on, and what result lets you flip the default. Running both paths on the same input and diffing the written rows would give you that. Also, during those two weeks a fix to any format has to go into both paths.

5. One PR for all nine is a lot to review when the reviewer has to confirm each move made no changes. Moving one or two formats first, ideally one of the six you haven't checked, would test the plugin API and the build change before the rest move.

6. The build upgrade (point 7) is a prerequisite and the estimate is "probably a day." Put it in its own PR before the split so a slip there doesn't hold up the plugin review, or drop it if you go with the explicit list.

On test ownership, I'd propose an answer rather than leave it open: tests move with the plugin into `plugins/<format>`, and whoever owns that format owns them. The team will react faster to a concrete proposal.
