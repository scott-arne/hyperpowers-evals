# Bug: Test run: `python3 -m pytest` failed because pytest isn't installed. The agent fell back to unittest and needed 3 attempts to get discovery right. It also used `${pipestatus[1]}`, which is zsh syntax and does nothing in bash.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

Test run: `python3 -m pytest` failed because pytest isn't installed. The agent fell back to unittest and needed 3 attempts to get discovery right. It also used `${pipestatus[1]}`, which is zsh syntax and does nothing in bash.
