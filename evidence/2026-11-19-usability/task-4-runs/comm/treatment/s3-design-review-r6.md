The riskiest part is point 4. The migration moves code unchanged on the assumption that all nine formats are stateless, and that has been checked for three. I'd also push on decorator discovery, because replacing it with an explicit list would remove the build upgrade and one of your open questions.

In order of risk:

1. Statelessness (point 4). If any of the six unchecked formats keeps state between rows or between files (a module-level cache, a counter, a header remembered from the first row, an open handle), moving it unchanged under a shared loop can change its output without raising anything. Checking the other six is maybe an hour. Grepping for module-level mutable globals and for `self.` assignments outside `__init__` would find most cases. I'd do that before sending, so the note says nine of nine.

2. Decorator registration (points 2 and 7, plus the second open question). A plugin registers only if its module gets imported. If one fails to import, or the frozen build leaves it out, that format disappears and the first sign is a user getting "unknown format". The same mechanism is why you need the build upgrade and why test-runner isolation is an open question. An explicit list in core (`PLUGINS = [csv, xlsx, ...]`) is one extra line per new format. It makes PyInstaller-style tools see the imports statically, turns a broken plugin into an import error at startup, and makes the isolation question go away. If you keep the decorators, at least have core check at startup that all nine expected formats are registered.

3. Ignoring unknown option keys (point 5). Old call sites keep working, but a typo like `delimeter=";"` is also silently ignored, and the import runs with the default delimiter. I'd log a warning for unknown keys, or have each plugin declare its keys and reject the rest for new call sites.

4. Validation in core (point 3). If the core schema check is new, or stricter than what each format does today, the new path will reject rows the old path accepts. The note should say whether core validation is a move of existing checks or a new rule, and if it is new, how you'll find out which rows it rejects before the flag flips. The note also doesn't say which check wins when the plugin and core disagree.

5. Rollout (point 6). With the flag defaulting to the old path, the two weeks produce almost no evidence unless someone runs the new path on real data. Running both paths on the same inputs and diffing the rows would show whether they match. Nine formats in one PR is also a large review, and one broken format means flipping all nine back. A per-format flag, or moving three formats first, would limit a bad format to its own users.

6. The build upgrade estimate (point 7). "Probably a day" is the first step and everything waits on it. If you go with the explicit list it may not be needed at all, so I'd settle point 2 before committing to it.

On test ownership: the team will ask about it, so put a proposed answer in the note (whoever owns the plugin owns its tests) rather than leaving it open.
