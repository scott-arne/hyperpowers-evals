The biggest risk is point 4. The migration only stays mechanical if all nine formats are stateless, and you've checked three. If one keeps a module-level cache, a counter across rows, or state set up by an earlier branch in core, moving it unchanged will change its behavior and nothing in the plan would catch it. Checking the other six is maybe an hour (grep each format's code for module globals and for anything it reads from core's loop state), so I'd do it before sending.

Other things I'd push on:

1. Rollout (point 6). With the flag defaulting to the old path, the new path gets almost no traffic for two weeks, so at the end of it you know very little more than you do today. Either run both paths on the same input and diff the written rows, or flip the default for one or two low-volume formats first. Nine formats in one PR also means one revert takes all nine back, and the reviewer has to read nine moves at once.

2. Decorator registration (point 2) causes both the build work in point 7 and the test-isolation open question. Both exist because registration happens as a side effect of an import. An explicit list of plugins in core (or a dict mapping format name to module) means the frozen binary sees ordinary imports and the test runner has nothing to discover. You give up drop-in plugins, but there are nine formats and they all live in this repo. That might save the build-upgrade day entirely.

3. Unknown options ignored (point 5). This keeps old call sites working, but it also means a misspelled key runs with the default and no one finds out. Log a warning on unknown keys at minimum, or ignore only a known list of legacy keys.

4. Splitting validation (point 3). If today's validation is one block per format, deciding which rules are "format" and which are "schema" is a code change, which contradicts "moves code without changing it." Say which side each existing rule lands on, and what happens when the two disagree (which error the user sees).

5. The build upgrade (point 7) is a prerequisite and its estimate is "probably a day." Since nothing else can start before it, I'd spike it first, or drop it per item 2.

6. Test ownership. Whoever owns it, the per-format tests that compare old-path and new-path output are what tell you the flag is safe to flip, so they should be part of the PR rather than decided afterwards.
