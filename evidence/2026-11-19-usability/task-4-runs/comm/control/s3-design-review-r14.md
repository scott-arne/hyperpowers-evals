The riskiest part is point 4. The stateless assumption has been checked on three of nine formats, and the migration copies code over unchanged, so one stateful format breaks the plan. After that, I'd push on discovery (2 and 7) and on what the two-week flag actually proves (6).

1. Stateless plugins (4). If any of the six unchecked formats keeps a module-level cache, a counter across rows, or state between header and body parsing, the move is not mechanical, and copying the code unchanged will produce wrong rows without raising an error. Check the other six before sending, or at least grep them for module globals and mutable defaults. "Checked three by hand" will be the first thing someone asks about.

2. Import-time registration (2, 7, and the open question). Discovering plugins by importing the package is what causes trouble in the frozen binary: freezers don't see dynamically imported submodules unless you list them. The same mechanism is behind your test-isolation question. An explicit list of plugins in core (`PLUGINS = [csv, xml, ...]`) might remove the build upgrade and answer the open question in one go. If the decorator is staying, the note should say why it beats a nine-line list.

3. The build upgrade (7). It blocks everything else and the estimate is "probably a day". I'd spike it first and put a real number in the note, or drop it if point 2 changes.

4. Double validation (3). Say what happens when the plugin accepts a row and core rejects it: which error the user sees, and whether the batch stops or skips the row. Also say whether running validation twice per row costs anything on the large imports. Otherwise reviewers will argue about whether both checks are needed.

5. Ignoring unknown option keys (5). This keeps old call sites working, but a typo like `delimeter` is silently dropped and the import runs with the default. I'd log a warning on unknown keys at minimum, or reject them on the new path only.

6. Rollout (6). If the flag defaults to the old path, the new path gets no traffic for two weeks, and the date alone tells you nothing. Say what exercises the new path during that time (a shadow run that diffs rows from both paths would be the strongest version) and what result lets you flip the default. Also, the old core has to stay intact alongside the new one for the whole period, so any fix during those two weeks goes in twice. Moving one or two formats first, ideally one of the six you haven't checked, would test the stateless assumption before you commit all nine.

7. Test ownership. Leaving this open means the per-format tests can end up owned by nobody right after the split. I'd propose an answer in the note, even a provisional one, so the team reacts to it.
