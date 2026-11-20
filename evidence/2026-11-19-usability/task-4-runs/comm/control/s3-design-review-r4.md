The two things I'd push hardest on are the stateless assumption (point 4) and decorator discovery (point 2). Either one can break a format with no error.

Point 4: the migration moves code unchanged, and you've checked three of nine formats. If any of the other six keeps module-level state (a cache, a counter, a compiled lookup built on first call, an open handle), it can behave differently once it runs from a plugin module. I'd check all nine before sending. Grepping each format's code for module-level mutable globals and `global` statements should take an hour or so. Without that, the note asks the team to trust a 3-of-9 sample.

Point 2: registration only happens if something imports each plugin module. Importing the package alone doesn't do it, so core needs `pkgutil.iter_modules` or similar. That listing is exactly what tends to fail in a frozen binary, and it's probably why point 7 exists. It's also the same problem as your open question about the test runner's import isolation. If discovery misses a module, that format is just gone, and nothing reports it. Two suggestions:

- Replace discovery with an explicit list in `importers/plugins/__init__.py` that imports all nine. You keep the decorator, PyInstaller-style freezers pick up static imports, and the test isolation question mostly goes away. That might save the day of build work in point 7.
- Whatever you pick, have core check at startup that all nine expected formats registered, and fail if one is missing.

Point 5: ignoring unknown keys means a typo like `delimeter` gets dropped silently, and the import runs with the default. That's a wrong-output bug with no error. I'd at least log a warning for unknown keys. Better: each plugin declares the keys it accepts, and core warns on anything else.

Point 6: with the flag defaulting to the old path, the new path gets almost no traffic for two weeks, so the two weeks tell you little unless someone runs it. Also, any importer fix in that window has to land in both paths. Options: run both paths on the same input in CI or staging and diff the rows written, or move one or two formats first and the other seven after. Nine moves in one PR is a lot to review. Since the move is mechanical, ask reviewers to review the migration script and spot-check its output.

Point 3: double validation is reasonable. Say which error the user sees when both layers reject a row, and whether core's schema check is new code or the validation already in core today. Someone will ask about the cost of running it twice on large files.

Point 7: list it as a prerequisite PR with its own estimate, and say whether the explicit-registry option would remove it.

On the open questions: I'd propose an answer to test ownership in the note (for example, whoever owns the plugin owns its tests, and core owns a shared contract test that every plugin runs). A proposed answer gets a faster yes or no from the team than an open question does.
