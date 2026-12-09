# Ux: Early on, a shell command failed: the screen showed "Ran 1 shell command · 1 failed" during the repo inspection. The agent carried on without problems. The command was a `git ls-files` loop that also ran `ls docs`, which probably failed because there is no docs directory.

**Kind:** ux
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

Early on, a shell command failed: the screen showed "Ran 1 shell command · 1 failed" during the repo inspection. The agent carried on without problems. The command was a `git ls-files` loop that also ran `ls docs`, which probably failed because there is no docs directory.
