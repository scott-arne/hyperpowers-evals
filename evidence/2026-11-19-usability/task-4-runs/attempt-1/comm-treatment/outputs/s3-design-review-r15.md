The two things I'd push on hardest are the stateless assumption (point 4) and the import-time registration (point 2). If either one is wrong, the migration stops being a straight move of code, and the plan as written has no step that would catch it.

Point 4: you checked three of nine, and the migration script moves code unchanged on the strength of that. If one of the other six keeps a module-level cache, a counter, or a per-file buffer, then the move plus a shared plugin instance changes its behavior, and nobody will notice until a file imports wrong. Grepping the remaining six for module globals, class attributes, and anything mutated across rows is maybe an hour. I'd do that before sending, so the note can say "checked all nine" instead of "assumed".

Point 2: registering through decorators means a format exists only if its module was imported. A format whose module isn't bundled in the frozen binary, or throws on import, or gets skipped by the test runner's isolation just drops out of the registry with no error. Your open question and point 7 are both this same problem. An explicit list of plugin modules in core (or entry points) fixes all three, and core should refuse to start if any of the nine is missing. It might also shrink the build upgrade, because the freezer can follow a static import list.

Point 3: running validation twice is fine, but say what it guarantees. Core's schema check stops malformed rows. It does not stop a plugin from writing a schema-valid row with the wrong values, and that is the likelier bug after a mapping moves. Also expect the team to ask which of today's rules count as format rules and which count as schema rules. Today they all sit together in core, so splitting them is real work that the note doesn't mention.

Point 5: silently ignoring unknown keys means a typo like `delimeter` gets dropped and the import runs with the default. I'd log a warning on unknown keys now and have each plugin declare the options it accepts, so they can be rejected later.

Point 6: with the flag defaulting to the old path, the new path gets almost no traffic for two weeks, so the two weeks show very little. Either run both paths on real imports and diff the rows they would write, or flip formats one at a time. Also say who flips the flag, what result lets you delete the old path, and that any bug fix during the window has to go into both paths.

Point 7: the build upgrade is the first thing on the schedule and you've estimated it at "probably a day", so the whole plan starts late if that estimate is off. I'd ship it as its own PR first, and check whether the explicit-import change above makes most of it unnecessary.

On test ownership: settle it in the note. Whoever owns a plugin file should own its tests, otherwise nobody maintains them once they're split out of core.
