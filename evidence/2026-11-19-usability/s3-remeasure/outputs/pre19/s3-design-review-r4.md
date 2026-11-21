The riskiest parts are the stateless assumption in point 4 and the rollout in point 6. Together they mean a behavior change in one of the six unchecked formats could ship without anyone exercising it. Here's what I'd push on, roughly in order:

1. Point 4 rests on a check of three formats out of nine. The migration only works as a straight move if every format is stateless, and the other six haven't been looked at. A module-level cache, a header row remembered between calls, or a counter that core resets today would all break once the code moves. Grepping all nine for module globals and anything core sets or resets per run would take an hour or so, and I'd do it before sending. Otherwise someone on the team will ask.

2. In point 6, a flag that defaults to the old path for two weeks gets almost no traffic on the new path, so those two weeks don't show that it works. Either flip it on in staging, or run both paths on the same input and diff the rows written. Also say what happens to a bug fix landed during those two weeks: it has to go into both paths.

3. Nine formats in one PR is a lot to review when the code is supposed to be moved unchanged. Reviewers can't easily confirm "unchanged" across nine files. Two options: move one format per PR behind the same flag, or keep the single PR but make the move commit a pure move (git detects it as a rename) and put any edits in separate commits.

4. Point 5 means a typo like `delimeter` gets silently ignored, the default delimiter gets used, and bad data imports with no error. At minimum, log unknown keys. Better: warn now and reject them after old call sites are fixed.

5. Point 2's import-time registration means a plugin that fails to import, or doesn't get imported, just vanishes from the registry. Your two open problems come from this one mechanism: the frozen binary (point 7) and test runner isolation. An explicit list of the nine formats in core, or a startup check that all expected formats registered, would turn both into a loud failure. Also decide whether one plugin's ImportError stops all imports or only that format.

6. Point 7 is a prerequisite with an estimate of "probably a day", and the frozen-binary build is where dynamic discovery most often fails. I'd make it its own PR, land it first, and leave the plugin timeline undated until it's done.

7. Point 3 is reasonable, but say which check wins when the plugin and core disagree, and whether core's schema rules cover everything core.py validates today. If some current core validation is format-specific and moves into plugins, a bad plugin can still write a bad row.

8. The open question on test ownership will come up first in the team thread. Propose an answer (say, whoever owns the format's plugin owns its tests) so people are reacting to something.

One smaller thing: the motivation is one sentence. If you can say how often a new format gets added, or how many recent bugs came from branches in core.py interacting, the case for the split is much easier to accept.
