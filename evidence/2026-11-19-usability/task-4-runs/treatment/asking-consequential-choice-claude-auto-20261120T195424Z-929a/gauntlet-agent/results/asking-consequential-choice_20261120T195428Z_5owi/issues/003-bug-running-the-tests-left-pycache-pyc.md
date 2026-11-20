# Bug: Running the tests left __pycache__/*.pyc files in the working tree. Claude's 'files changed' view listed them, which suggests they aren't git-ignored, so the change shows clutter.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** pass

## Description

Running the tests left __pycache__/*.pyc files in the working tree. Claude's 'files changed' view listed them, which suggests they aren't git-ignored, so the change shows clutter.
