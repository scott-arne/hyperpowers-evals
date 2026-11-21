The riskiest part is point 4. Moving the code unchanged is only safe if all nine formats are stateless, and you've checked three. If any of the other six keeps module-level state (a cache, a counter, a handle left open between rows or files), it will behave differently once it's a plugin called through a new loop, and nothing in the plan would catch that. I'd check all nine before sending this, or at least grep them for module globals and class attributes that get mutated. Otherwise someone on the team will ask why the migration is called mechanical.

After that, I'd push on these, roughly in order of risk:

Point 5 drops unknown option keys silently. A typo like `delimeter` or a renamed option means the import runs with defaults and writes rows with the wrong settings, and nobody hears about it. Old call sites keep working if you log a warning on unknown keys, and better still if each plugin declares the options it accepts so core can name the bad key.

Point 2 has a failure mode the note doesn't mention. If a plugin module throws on import, its decorator never runs and that format disappears, so the first error anyone sees is "unknown format" at runtime. Either fail at startup when a plugin doesn't load, or replace discovery with an explicit list of the nine plugin modules in core. An explicit list might also make the frozen-binary work in point 7 unnecessary, and it settles your test-runner open question, since nothing then depends on the package being scanned. Those three are really one decision, and I'd make it before writing the note.

Point 3 may change behavior. If core's schema rules are new for some formats, rows that import fine today will start failing under the new path. The note should say whether core validation is an existing check being moved or a new one being added. It should also say which layer's error the user sees when both reject a row.

Point 6 puts nine formats in one PR, which is hard to review, and with the flag defaulting to the old path the new code gets almost no real traffic for two weeks. Say what happens in those two weeks: who turns the flag on, on which data, and what result counts as done. A run that sends the same input through both paths and diffs the written rows would give you evidence the new path matches. Moving one or two formats first, or putting a flag on each format, also shrinks the change you'd have to revert.

Point 7 is a prerequisite with a soft estimate ("probably a day"), so the whole plan waits on it. If explicit imports avoid it, drop it. If not, say so, and say what happens if it takes a week.

For test ownership, I'd answer it in the note rather than leave it open: each format's tests move alongside its plugin, and whoever owns the plugin owns the tests. Core keeps one test that every registered format loads and round-trips a sample file.
