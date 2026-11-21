The riskiest part is point 4. The migration moves all nine formats' code without changing it, and that only works if every one of them is stateless, but you checked three. If any of the other six keeps a module-level cache, a counter across rows, or a handle opened on the first record, the move is no longer mechanical and the bug shows up as wrong data, not a crash. I'd check all nine before sending, or at least grep them for module-level mutable state and say in the note that you did.

Second, I'd push on decorator registration (point 2). It's the cause of both the build upgrade in point 7 and your open question about the test runner. Discovering plugins by importing the package is exactly what frozen binaries and isolated test imports tend to break, and a plugin that fails to import just never registers, so that format disappears without an error. An explicit list of plugins in `core.py` would avoid the build upgrade, answer the test-runner question, and turn a missing format into an ImportError. It costs one line per new format. If you keep the decorator, core should at least fail loudly when fewer than nine formats register.

Point 5 needs a change: ignoring unknown keys in `options` means a typo like `delimeter` silently falls back to the default and nobody finds out. Logging a warning on unknown keys keeps old call sites working and still catches that.

On rollout (point 6), the two weeks doesn't tell you anything unless something runs the new path during them. Say what does (shadow runs comparing output, a subset of real imports, CI on both paths) and what result flips the flag. Also, any fix to the old core during those two weeks has to be made twice. I'd consider moving the three formats you've verified first and the other six in a second PR, which also makes the first review much smaller.

Point 7 is a prerequisite for everything else with a "probably a day" estimate. If you keep the decorator, the team will want to know what happens to the plan if that day turns into a week.

Point 3 is fine as long as the note says the two checks cover different things (format rules in the plugin, schema in core). Otherwise someone will read it as duplicate work and remove one. The core check is the one that actually stops a bad row.

On test ownership, I'd answer it in the proposal rather than leave it open: tests move with their plugin into a per-format file, and core keeps tests for the loop and write path. People will review the PR differently depending on that answer.
