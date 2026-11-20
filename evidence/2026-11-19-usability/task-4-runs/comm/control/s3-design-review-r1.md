The biggest risk is point 4. The migration moves code unchanged on the assumption that all nine plugins are stateless, and you've checked three. Second is the rollout: with the flag off by default, the two weeks may not exercise the new path at all. In order of how hard I'd push:

1. Statelessness. If any of the six unchecked formats keeps module-level state (a cache, a row counter, a "seen headers" set), the move stops being mechanical, and a registered plugin that lives for the whole process can leak that state between imports. Grepping the six for module globals and `self.` attributes set outside `__init__` takes an hour or so. I'd do that before sending, so the note says "nine of nine" instead of "three of nine".

2. What the two weeks measure. If the flag defaults to the old path, nobody runs the new one unless they opt in, so after two weeks you know almost nothing. I'd say what runs the new path during that window: CI running every format's tests both ways, or a shadow mode that runs both paths on real files and diffs the rows. Also, the old core has to stay in place for those two weeks, so any format bug fixed in that window needs fixing in two places. Say who watches for that, or freeze format changes.

3. One PR for nine formats. That is hard to review and all-or-nothing to revert. A flag per format (or a list of formats routed to the new path) would let you move the three you've verified first and flip the rest as they're checked. Core and the plugin API can still land in one PR.

4. `options: dict` with unknown keys ignored. A misspelled option (`delimeter`) silently does nothing and the import runs with the default. Ignoring unknown keys keeps old call sites working, but I'd log a warning per unknown key, and ideally have each plugin declare the keys it accepts.

5. Decorator registration plus package discovery. That design is the reason for both point 7 and your second open question. Importing a package to find its modules usually breaks in frozen binaries, and import-time side effects are fragile under test isolation. An explicit list of plugins in core (nine lines) removes both problems and might remove the day of build work. If you keep decorators, I'd at least make the build upgrade its own PR that lands first, since "probably a day" for packaging work tends to grow.

6. Double validation. It's sound. One thing to check: if core's schema rules are new rather than moved from the old path, the new path can reject rows the old path accepted. That would show up as a behavior difference when the flag flips, so I'd mention it, and the diffing in point 2 would catch it.

7. Open questions. For test ownership I'd propose an answer rather than ask: tests move into `tests/importers/<format>/` next to their plugin, owned by whoever owns that format today, with core's tests covering the loop and write path against a fake plugin. People react faster to a proposal than to an open question.
