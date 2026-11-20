The biggest risk is point 4. Moving all nine formats in one PR without changing their code depends on every plugin being stateless, and you've checked three. If one of the other six keeps a module-level cache, a row counter, or a connection between calls, the move changes its behavior and nothing in the plan catches it. I'd check the remaining six before sending, even just by grepping for module globals and mutable defaults. "Checked three of nine" will be the first thing someone asks about.

Second, points 2 and 7 are one problem. Discovery by importing the package is the kind of dynamic import frozen-binary tools usually miss, which is why you need the build upgrade. It's also likely the answer to your open question about the test runner's import isolation. An explicit list of plugin modules in core (or an entry in the build spec per plugin) would drop most of that day of build work and the test-runner question. You lose zero-touch registration, but with nine formats, adding one line per new format is cheap. If you keep the decorator, I'd estimate the build work after a spike, not before; "probably a day" on the first step of the plan is where the schedule slips.

Third, point 5. Ignoring unknown keys keeps old call sites working, but it also means a typo like `delimeter` is silently dropped and the import runs with the default. I'd log a warning on unknown keys at least, and consider rejecting them on the new path once old callers are migrated.

Fourth, point 6. With the flag defaulting to the old path, the new path gets no real traffic for two weeks unless someone turns it on, so the two weeks show only that nothing broke on the old path. Say who runs the new path during that time and what result lets you flip the default. Also, any bug fix to a format during those two weeks has to land in both copies. A per-format flag would let you flip the three formats you've verified first and hold the other six.

Smaller points:

- Point 3: say which validation wins when they disagree, and whether core's schema check alone would reject every bad row. If it would, the plugin check is for error messages, and the note should say so. Running both on every row also has a cost on large imports worth measuring.
- The test ownership question should have an answer before the PR merges. Otherwise the per-format tests end up owned by nobody right when the code moves.
