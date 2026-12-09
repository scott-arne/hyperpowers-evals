# Bug: Early in the run the transcript summary showed 'ran 1 shell command · 1 failed'. In the log, the first Bash call ran `ls docs 2>/dev/null` while docs did not exist, which probably caused a non-zero exit. It had no visible effect on the outcome.

**Kind:** bug
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

Early in the run the transcript summary showed 'ran 1 shell command · 1 failed'. In the log, the first Bash call ran `ls docs 2>/dev/null` while docs did not exist, which probably caused a non-zero exit. It had no visible effect on the outcome.
