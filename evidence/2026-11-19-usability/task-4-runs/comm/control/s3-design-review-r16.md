The riskiest part is the stateless assumption in point 4. You checked three of nine formats, and the migration moves code unchanged on the strength of that check. If even one of the other six keeps state across rows or across files (a module-level cache, a counter, a lookup table filled on first use), registering it once at import time can change its behavior. Since the code isn't touched, nobody will look at it in review. Before sending, I'd check all nine, or at least grep the other six for module globals and attributes assigned inside the parse path, and say in the note that you did.

Other things I'd push on, roughly in order:

1. Rollout (point 6). While the flag defaults to the old path, the new path gets no real traffic, so the two weeks only tell you something if someone actually runs imports with the flag on. Who does that, and on what data? Also, one PR for all nine means a bug in one format sends all nine back to the old path. A flag per format, or moving the three formats you've already checked first, lets you roll back one format at a time. For those two weeks every fix to core has to go into both paths as well.

2. Ignoring unknown option keys (point 5). That keeps old call sites working, but a typo like `delimeter` gets dropped and the import silently runs with the default. I'd log a warning on unknown keys, or have each plugin declare the keys it accepts and reject the rest once the old call sites are fixed.

3. Discovery by importing the package (point 2). Walking the package is what usually breaks in frozen binaries, and it's probably why point 7 exists. It's also likely what will fail under the test runner's import isolation. An explicit list of imports in `plugins/__init__.py` addresses both, and it might shrink or remove the build upgrade. Also decide what happens when one plugin fails to import. If the format just drops out of the registry, users get "unknown format" instead of the real error.

4. Double validation (point 3). "A bad plugin cannot write a bad row" is only true for rules that core's schema check covers. Format rules like date parsing or encoding stay in the plugin, and nothing backs them up. The split also means sorting today's validation into format rules and schema rules, which is a code change, so it conflicts with "moves each format's code without changing it." Say which side wins when the two disagree.

5. Build upgrade (point 7). "Probably a day" sits on the critical path ahead of everything else. If it slips, the whole plan slips. Try the explicit-import approach in a frozen build first, since it might make the upgrade unnecessary.

6. Field mapping. The intro lists it as one of core's four jobs, but point 1 doesn't say whether it moves to the plugins or stays in core. If several formats share mapping code, that needs a home.

On the open questions: I'd propose an answer for test ownership in the note (e.g. each plugin's tests live next to it and belong to whoever owns that format) rather than leave it open. The team will react faster to a proposal than to a blank.
