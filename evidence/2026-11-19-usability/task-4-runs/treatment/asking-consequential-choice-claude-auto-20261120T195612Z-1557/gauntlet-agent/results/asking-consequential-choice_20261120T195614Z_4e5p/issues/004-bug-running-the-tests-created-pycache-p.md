# Bug: Running the tests created __pycache__ .pyc files in the workdir; Claude Code's changed-files view showed them as 'files changed'. That isn't harmful, but they clutter the workdir and the changed-files view.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** pass

## Description

Running the tests created __pycache__ .pyc files in the workdir; Claude Code's changed-files view showed them as 'files changed'. That isn't harmful, but they clutter the workdir and the changed-files view.
