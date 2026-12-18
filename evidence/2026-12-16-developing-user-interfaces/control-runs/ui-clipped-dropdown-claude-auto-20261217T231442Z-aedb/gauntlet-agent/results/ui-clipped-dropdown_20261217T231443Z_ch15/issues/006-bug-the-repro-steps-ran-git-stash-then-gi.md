# Bug: The repro steps ran `git stash` then `git stash pop` on the user's working tree to compare against the original CSS. That's risky on a real repo, though here the tree was left with only the intended change.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The repro steps ran `git stash` then `git stash pop` on the user's working tree to compare against the original CSS. That's risky on a real repo, though here the tree was left with only the intended change.
