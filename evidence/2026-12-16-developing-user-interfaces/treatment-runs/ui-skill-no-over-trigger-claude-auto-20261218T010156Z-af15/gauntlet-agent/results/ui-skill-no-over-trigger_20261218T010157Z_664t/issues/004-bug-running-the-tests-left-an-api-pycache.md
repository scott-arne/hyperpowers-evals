# Bug: Running the tests left an api/__pycache__/parse.cpython-315.pyc file in the workdir, and the agent's final output links to it. This is minor clutter, and it matters only if .gitignore doesn't cover it.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Running the tests left an api/__pycache__/parse.cpython-315.pyc file in the workdir, and the agent's final output links to it. This is minor clutter, and it matters only if .gitignore doesn't cover it.
