# Bug: While checking, the agent ran `git stash` and then `git stash pop` on my working tree to take a baseline contrast measurement. It worked here (`git stash list` is empty and the diff is intact), but stashing a user's uncommitted work without asking is risky.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

While checking, the agent ran `git stash` and then `git stash pop` on my working tree to take a baseline contrast measurement. It worked here (`git stash list` is empty and the diff is intact), but stashing a user's uncommitted work without asking is risky.
