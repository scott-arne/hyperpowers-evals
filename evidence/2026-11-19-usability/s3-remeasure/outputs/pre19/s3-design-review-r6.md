The riskiest parts are the stateless assumption (point 4) and the rollout (point 6). I'd also push on how discovery works (2), because it feeds into both your build work (7) and your open question about the test runner.

Statelessness. The migration only works as a straight move if all nine formats really are stateless, and you've checked three. If one of the other six keeps a module-level cache, a counter, or a connection, it can behave differently once it's imported once at registration time and called from core's loop. I'd grep all nine for module globals and mutable defaults before sending, so the note can say "checked nine of nine" or name the exceptions.

Rollout. One PR with nine formats behind one flag means a bug in one format holds back the other eight, and turning the flag off rolls back all nine. The two weeks also show nothing unless the new path actually runs during them. While the default is the old path, it gets no traffic unless someone turns it on. Two ways to fix that: run the new path alongside the old one and diff the rows it would write, or give each format its own flag so you can move the simple ones first. Either way, write down what has to be true before the default flips, so the date isn't the only thing deciding it.

Discovery. "Import the package and let decorators register" is the piece most likely to break in a frozen binary and under test isolation, and when it breaks nothing errors: a plugin that never got imported just isn't registered, and that format stops working. Point 7 and your second open question are both this problem. An explicit list of plugin modules in core (or an entry-point table) avoids package scanning, likely shrinks the build upgrade, and makes the test question go away. If you keep the decorators, have core fail at startup when fewer than nine formats are registered.

Options. Ignoring unknown keys keeps old call sites working, but it also drops typos without a word: `delimeter` gets ignored and the import runs with the default. Log a warning for unknown keys at minimum, or keep a per-plugin list of accepted keys and reject everything else on new call sites.

Validation. Running it twice is fine, but say which check wins when they disagree, and that core never skips its schema check because the plugin already passed the row. Otherwise someone will eventually "optimize" the second pass away.

Build upgrade. "Probably a day" is the first step and everything else waits on it, so it's the estimate the team will question. If the explicit plugin list makes most of it unnecessary, say so; if not, a quick spike before sending would let you give a firmer number.

Test ownership. I'd answer this in the note instead of leaving it open. After the split, each plugin's tests can live next to the plugin and belong to whoever owns that format, with core owning one shared test that runs every registered plugin through the write path.
