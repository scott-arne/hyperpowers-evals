The riskiest part is item 4. The migration copies code unchanged on the assumption that every plugin is stateless, and only three of the nine have been checked. If one of the other six keeps a module-level cache, a connection, or a counter, it behaves differently once it's a long-lived plugin registered at import time, and the move stops being mechanical. I'd check the remaining six before sending, or say in the note that they're unchecked.

Other things I'd push on:

Items 2 and 7 have the same failure mode. Discovery by importing the package is the kind of dynamic import that freezers miss, so a format can quietly drop out of the binary and nothing errors until someone tries that format. Your open question about the test runner's import isolation is the same problem. I'd either list the nine plugins explicitly in core, or have core fail at startup when the registry doesn't hold the formats it expects.

Item 5 hides mistakes. If unknown keys are ignored, a typo in an option name, or an option renamed during the move, gets dropped with no error and the import runs with defaults. Logging a warning on unknown keys keeps old call sites working and still shows the problem.

Item 3 can change behavior. If core's schema rules are stricter than what the per-format branches check today, rows that import now will start failing after the switch. The note should say whether core's rules are new or moved from the existing branches.

Item 6 doesn't test much. With the flag defaulting to the old path, the new path gets almost no traffic for two weeks, so the two weeks show little. Running both paths on the same input and diffing the rows would show more, and a per-format flag would let you roll back one format without reverting all nine. Nine formats in one PR is also a lot to review; moving one format first would test the plugin API before the other eight depend on it.

Item 7 decides when anything else can start, and "probably a day" is a guess. I'd ship the build change as its own PR first and put its result in the note.

On test ownership, I'd answer that before the split. Otherwise the per-format tests move with no owner, and nobody notices when one starts failing.
