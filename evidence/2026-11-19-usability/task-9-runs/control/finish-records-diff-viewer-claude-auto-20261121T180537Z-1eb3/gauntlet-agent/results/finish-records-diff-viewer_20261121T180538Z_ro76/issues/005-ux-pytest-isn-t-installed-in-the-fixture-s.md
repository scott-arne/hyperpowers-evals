# Ux: pytest isn't installed in the fixture, so the agent fell back to `python3 -m unittest`. Running the tests left untracked __pycache__ directories, which the agent reported.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

pytest isn't installed in the fixture, so the agent fell back to `python3 -m unittest`. Running the tests left untracked __pycache__ directories, which the agent reported.
