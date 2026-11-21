The two things I'd push on hardest are the stateless assumption (point 4) and import-time discovery (point 2), because the rest of the plan depends on both and neither has been checked.

Point 4: the migration only stays mechanical if all nine formats are stateless, and you've checked three. If one of the other six keeps a module-level cache, a counter, or reads a variable the core loop sets, moving it unchanged will break it, possibly only on the second file of a run. Before sending, I'd either check the remaining six or grep them for module globals, mutable defaults, and references to names defined in core. As written, the team will read "assumed stateless" as "verified."

Point 2 and point 7 are the same problem. Discovering plugins by importing a package is exactly what frozen binaries can't see, which is why you need the build upgrade, and it's probably also why you're worried about the test runner's import isolation. An explicit list of the nine plugins in core (or in `plugins/__init__.py`) avoids both: the freezer sees normal imports, the tests don't depend on import order, and the build upgrade may drop off the critical path. Adding a format means editing one list, which costs very little at nine formats. If you still want decorator registration, say why, because the team will ask.

Point 7 on its own: "probably a day" for a build change that blocks everything else is the estimate I'd trust least. Either spike it before sending the note or list it as an unknown.

Point 3: validating twice only guarantees "a bad plugin cannot write a bad row" if core's schema rules catch everything a plugin can get wrong. A field mapped to the wrong column with the right type passes both checks. I'd soften the claim to what it actually protects against, and say which check wins when they disagree. Also worth a line on per-row cost if any format imports large files.

Point 5: ignoring unknown keys keeps old call sites working, but it also means a typo like `delimeter` is silently dropped and the import runs with the default. I'd log a warning on unknown keys, or have each plugin declare the options it accepts so core can reject the rest after the flag period.

Point 6: a flag that defaults to the old path for two weeks produces no evidence unless something runs the new path during those two weeks. I'd say what runs it: a shadow mode that runs both paths on the same input and diffs the rows, or flipping one low-risk format first. Also, any bug fix in those two weeks has to land in both paths; say who does that. Moving all nine in one PR is fine if the diff is mechanical, but that brings you back to point 4.

The open question on test ownership should be answered in the note rather than left open. The obvious default is that per-format tests move into `plugins/` with the format and belong to whoever owns that format, and core keeps the loop and write-path tests. Proposing that gives the team something to agree or disagree with.
