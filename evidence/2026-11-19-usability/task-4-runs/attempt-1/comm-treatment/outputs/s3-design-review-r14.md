The two places I'd push hardest are the stateless assumption (point 4) and import-time discovery (point 2). A third of the formats are verified, and the discovery choice causes the build work and one of your open questions.

Import-time registration is the cause of point 7 and of the test-isolation question. Both exist because core only learns about a plugin if something happens to import its module. A frozen binary drops modules nothing imports by name, and a test runner that isolates imports may never trigger the decorator. An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) removes both problems: the freezer sees normal imports, tests see the same registry as production, and adding a format is one line. You might be able to skip the build upgrade entirely. If you keep the decorator, I'd prototype the frozen build before committing to the rest, since "probably a day" is an estimate sitting in front of everything else.

On point 4, "moves code without changing it" is only safe if all nine really keep no state. You checked three. The thing to look for in the other six is module-level variables: caches, counters, a parser built once and reused. Today those may reset between runs because of how core calls them. As registered plugins they live as long as the process does, so state can leak from one import into the next. A grep for module-level assignments and `global` across the six would take less time than reading them, and I'd put the result in the note.

Rollout (point 6): with the flag defaulting to the old path, the new path only runs when someone turns it on. If nobody does, two weeks pass with no evidence. Say who runs the new path during those two weeks and on what data, or run both paths and diff the rows they would write. Nine formats in one PR also means one bad format holds back the other eight. Moving one simple format first would show whether the plugin API works before the bulk move.

Point 5: ignoring unknown keys means a misspelled option (`delimeter`) silently does nothing, and the user gets output parsed with defaults. I'd at least log a warning for unknown keys so typos show up.

Point 3 is fine as protection against rows that break the schema, but say that's its limit. A plugin that maps a field to the wrong column still writes a valid row. Also say which check wins if the plugin and core rules disagree.

On test ownership, I'd decide before the split. My default would be that per-format tests move next to each plugin and the plugin's owner owns them. Otherwise they stay in the old location and nobody updates them.
