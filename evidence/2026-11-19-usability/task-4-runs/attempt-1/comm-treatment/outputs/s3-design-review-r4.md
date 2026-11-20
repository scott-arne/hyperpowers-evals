The riskiest parts are the stateless assumption (point 4) and import-time discovery (points 2 and 7). I'd push hardest on those before sending.

Point 4: you checked three of nine formats, and the migration moves code without changing it. If any of the other six keeps module-level state (a cache, a counter, a compiled lookup table someone mutates, an open file handle), that state now lives in a module that gets imported once and reused across every import run, and nothing in the move will catch it. Check all nine before the proposal goes out, or at least grep the six for module globals and class attributes that get assigned. As written, "assumed stateless" is the claim the whole mechanical migration depends on, and it's a third verified.

Points 2 and 7 plus your second open question are one problem. Registration by decorator at import time only works if something imports the module. PyInstaller-style freezing doesn't see dynamic package imports, which is why you need the build upgrade, and test runners with import isolation can run a test before the plugin module has been imported. An explicit list of the nine plugins in core (or in `plugins/__init__.py`) avoids all of it: the freezer sees normal imports, tests get the same registry every time, and the day of build work may go away. Adding a format means adding one line to the list, which is a small cost next to the current branch-per-format. I'd make that the default and keep decorator discovery only if someone has a concrete need for third-party plugins.

Point 5: ignoring unknown keys means a typo like `delimter` is silently dropped and the import runs with the default. That produces wrong data with no error. Log a warning on unknown keys at minimum; better, warn during the transition and reject them after.

Point 6: nine formats in one PR is a big review, and a flag that defaults to the old path for two weeks only tells you something if the new path actually runs during those two weeks. Who exercises it? Two options that would give real evidence: move one or two formats first and leave the rest on the old path, or run both paths on the same input in staging and diff the written rows. Also say whether the flag is global or per format. A global flag means one broken format rolls back all nine.

Point 3: "a bad plugin cannot write a bad row" overstates it. Core's schema check catches rows with the wrong shape, but a plugin that maps a field wrong (dates swapped, amounts in cents vs dollars) writes a row that passes the schema. Say what the second check does catch. Also decide what happens when plugin and core rules disagree, so it isn't settled ad hoc in review.

Point 7: "probably a day" is a prerequisite with an unknown size. If you keep the build upgrade, timebox a spike on it before committing to the rest of the schedule.

Write path: the note says core keeps the write path for all formats. If any format has its own branch in the write path today (special upsert, batching, a different table), that code doesn't fit the split as described. Worth a sentence saying whether you checked.

On test ownership: I'd put it in the proposal rather than leave it open. Per-format tests move into the plugin alongside its code and belong to whoever owns that format; core keeps tests for the loop, the write path, and the registry.
