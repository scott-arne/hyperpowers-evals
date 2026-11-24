# Bug: The first `ls tests wc_tool; python3 -m unittest` call showed '4 files changed (binary...)': __pycache__ .pyc files appeared in the working tree. They did not end up committed (git status was clean afterwards, presumably ignored), but it is noise.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

The first `ls tests wc_tool; python3 -m unittest` call showed '4 files changed (binary...)': __pycache__ .pyc files appeared in the working tree. They did not end up committed (git status was clean afterwards, presumably ignored), but it is noise.
