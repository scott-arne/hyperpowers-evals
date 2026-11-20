The biggest risk is point 4. The migration moves code unchanged on the assumption that every plugin is stateless, and that has been checked for three of the nine formats. If any of the other six keeps module-level state (a cache, a counter, a compiled lookup table filled on first use, an open file handle), moving it into a module that gets imported once at discovery changes when that state is created and how long it lives, and the "move without changing it" claim no longer holds. I'd check all nine before sending, or at least grep the six for module globals and say in the note what you found.

The rest, roughly in order of how hard I'd push:

Points 2 and 7 and your second open question have the same cause. Import-time decorator registration depends on something importing every plugin module. Frozen-binary tools don't follow dynamic package imports, which is why you need the build upgrade, and test runners with import isolation may never import the plugin, which is your open question. An explicit list in core (nine import lines, or a dict from format name to class) avoids both. You'd likely skip the day of build work, the test question goes away, and adding a format costs one line in core instead of a branch. I'd ask the team whether auto-discovery is worth a build change and an unresolved test problem.

Point 5: ignoring unknown keys keeps old call sites working, but it also accepts typos. `{"delimter": ";"}` will import with the default delimiter and report no error. I'd log a warning for unknown keys, or have each plugin declare the keys it accepts and reject anything else once the old call sites are updated.

Point 6: two weeks behind a flag that defaults to the old path means the new path runs only where someone turns it on. Unless something exercises it, you flip the default after two weeks with no more evidence than on day one. Say what exercises it: CI running every format's tests on both paths, or a shadow mode that runs both on real imports and diffs the rows. Also, any format bug fixed in those two weeks has to be fixed in both places. And one PR moving nine formats is hard to review. The three you've checked could go first, with the other six following once they're verified.

Point 3: say what happens when the plugin passes a row and core rejects it. Does the import fail, skip the row, or log it? And which layer does the error message point at? Core's check is the one that stops a bad plugin from writing a bad row, so the note should make clear the plugin check is for earlier, more specific errors and core's check is what guarantees correctness.

Point 7 is a prerequisite but sits last in the list, and "probably a day" is the one estimate that everything else waits on. Move it to the top, or drop it if you go with explicit registration.

First open question: decide who owns the per-format tests before the split. If it's left open, the tests end up owned by whoever touched core last, which is the situation you're trying to get out of.
