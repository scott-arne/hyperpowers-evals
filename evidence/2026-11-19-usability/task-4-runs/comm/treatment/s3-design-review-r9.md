The biggest risk is point 4. The whole migration depends on plugins being stateless, and you've checked three of nine. If one of the other six keeps a module-level cache, a counter across rows, or an open file handle, "move without changing it" stops being mechanical and the one-PR rollout breaks. I'd check all nine before sending, or the team will ask, and say in the note what you looked for.

Second is the all-at-once rollout (point 6). One flag for nine formats means a bug in one format sends all nine back to the old path. A flag per format, or moving them in two or three batches, lets you roll back only the broken one. Also say what you'll measure during the two weeks. A rarely used format may get no imports at all in that window, so "no complaints" tells you nothing about it. And while the flag is up, any bug fix has to land in both paths.

Points 2 and 7 and your second open question are one problem: import-time discovery. The frozen binary can't find the plugins, the test runner's isolation may not trigger the imports, and in both cases a missing plugin shows up as "unknown format" at runtime rather than a startup error. An explicit list of the nine plugin imports in core would likely fix all three. Freezers follow static imports, so it may remove the day of build work entirely. If you keep the decorator, add a startup check that all nine registered. Either way, I'd answer the test-isolation question before sending; right now it's an open question about whether the design works.

Point 5: ignoring unknown keys keeps old callers working, but a typo like `delimter` is silently dropped and the import runs with the default. Have each plugin declare its keys and log a warning on anything else, so you get compatibility and still see the mistake.

Point 3: running validation twice is fine as protection, but say what happens when the two disagree, and which layer owns rules that sit in both (required fields, types). Otherwise the copies drift and nobody knows which one to edit. Also check that core's schema validation already covers everything the current inline validation does, so no format gets looser in the move.

Point 7 is a prerequisite with a "probably" estimate. I'd do it, or the explicit-import spike above, as a separate first PR so the plan's timeline isn't resting on a guess.

On test ownership: I'd propose that each format's tests move with its plugin file and whoever owns the plugin owns the tests. Put that in as the plan and let people object, rather than leaving it open.
