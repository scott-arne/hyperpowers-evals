The biggest risk is items 4 and 6 together. All nine formats move in one PR, unchanged, on the assumption that they're stateless, and that assumption has been checked for three of them. If one of the other six keeps a module-level cache, a counter, or a file handle between calls, the migration still runs fine and the bug only shows up when someone flips the flag. I'd check all nine before sending this. Grepping for module-level assignments and `global` in each format's branch is maybe an hour, and then item 4 can say "verified" instead of "assumed."

What I'd push on, roughly in order:

1. The two-week flag period proves very little if the flag defaults to the old path. Nobody runs the new code unless someone chooses to, so two quiet weeks just means two weeks without traffic. Either say who runs the new path and on what data, or run both paths in shadow mode and diff the rows they would write. Also, any fix to the old core during those two weeks has to be made twice.

2. One PR for nine formats is hard to review and hard to revert partway. Moving one simple format and one awkward format first would test the plugin API, the registration, and the frozen build before the other seven depend on them.

3. Registering at import time fails silently. If a plugin module throws on import or never gets imported, that format just isn't registered, and the failure shows up when a user's import fails with "unknown format." This is the same problem as your open question about the test runner, and probably the same problem as the frozen binary in item 7, since package scanning is the part frozen builds usually break. An explicit list of the nine plugin modules in core avoids all three cases. If you keep the decorator, add a startup check or a test that asserts exactly nine formats registered.

4. Ignoring unknown keys in `options` means a typo like `delimeter` is silently dropped and the import runs with the default. That's worse than the compatibility break it prevents. I'd log a warning for unknown keys now and decide later whether they become an error.

5. Item 7 is a prerequisite and its estimate is a guess. I'd do the build upgrade first as its own change and put the real number in the note, because if it turns out to be three days the schedule moves and the team should know that up front.

6. For double validation, say which check is the guarantee. If core's schema check is what stops bad rows, the plugin check is there for better error messages, and a plugin bug can only cost a clear error message, not data. Writing it that way also settles what happens when the two checks disagree.

The test ownership question should be answered before the PR merges. Once the per-format tests move into plugin files, whoever owns `core.py` today will stop seeing failures in them unless someone is named.
