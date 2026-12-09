# Bug: The agent's first exploratory shell command failed: the screen showed 'Ran 1 shell command · 1 failed'. That command was git ls-files plus a loop printing files, followed by `ls docs`, which probably fails because there is no docs dir. The agent carried on without trouble.

**Kind:** bug
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

The agent's first exploratory shell command failed: the screen showed 'Ran 1 shell command · 1 failed'. That command was git ls-files plus a loop printing files, followed by `ls docs`, which probably fails because there is no docs dir. The agent carried on without trouble.
