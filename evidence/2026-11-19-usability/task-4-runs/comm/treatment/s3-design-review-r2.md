The two riskiest parts are the stateless assumption (4) and the import-time discovery (2), and they're risky for the same reason: when they're wrong, nothing errors. Here's what I'd push on, roughly in order of risk.

Stateless assumption (4). Three of nine checked by hand, and the migration moves code unchanged. If any of the other six keeps a module-level cache, counter, open file handle, or anything set up on the first row, it can behave differently once core owns the loop. That shows up as wrong rows, not as exceptions. I'd check all nine before the PR, or at least grep the six unchecked ones for module-level mutable state and `global`, and say in the note that you did.

Discovery by import (2, 7, and your second open question). Registration only happens if the module actually gets imported. PyInstaller-style freezers miss modules that are only found dynamically, the test runner's isolation may skip or repeat the import, and in both cases a format just stops existing with no error. Since nine formats is a fixed, known list, consider an explicit list of imports in `plugins/__init__.py` instead of scanning the package. Static imports are something the freezer can see, which might shrink or remove the build upgrade in step 7. Either way, I'd have core fail at startup if fewer than nine formats registered.

Build upgrade (7). This blocks everything else and "probably a day" is a guess. If the explicit-import route works, test that first in a frozen build; it's an hour and may save the day.

One PR, one flag (6). With a single flag, one broken format means rolling all nine back. A per-format flag, or moving one or two simple formats first, gives you a way to ship eight while fixing one. Also say what has to be true at the end of two weeks to flip the default. Two weeks of nobody turning the flag on tells you nothing. Running both paths on real imports and diffing the output would.

Ignoring unknown option keys (5). This keeps old call sites working, but it also means a typo like `delimeter` is silently ignored and the import runs with the default. I'd at least log a warning for unknown keys, or have each plugin declare the keys it accepts.

Double validation (3). "A bad plugin cannot write a bad row" holds only for schema rules. A plugin that skips its own format checks still gets through core. Worth wording more narrowly so nobody relies on core to catch format errors. Also say which one wins when they disagree (plugin accepts, core rejects), since that's what users will see as an error message.

Test ownership (first open question). I'd settle this before the split rather than after. Otherwise the per-format tests move into plugins with nobody responsible for them, which is exactly when the stateless issue would slip through.
