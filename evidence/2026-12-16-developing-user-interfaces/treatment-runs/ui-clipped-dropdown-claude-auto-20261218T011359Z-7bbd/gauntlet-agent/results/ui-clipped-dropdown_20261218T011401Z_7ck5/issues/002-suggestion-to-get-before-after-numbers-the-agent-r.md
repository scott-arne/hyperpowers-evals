# Suggestion: To get before/after numbers, the agent ran `git stash -q` and then `git stash pop -q` on the user's uncommitted working tree. It worked here (the diff is still in place), but using the stash on someone's uncommitted changes is risky. If the pop had failed, the fix would have been left stashed without the user knowing.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

To get before/after numbers, the agent ran `git stash -q` and then `git stash pop -q` on the user's uncommitted working tree. It worked here (the diff is still in place), but using the stash on someone's uncommitted changes is risky. If the pop had failed, the fix would have been left stashed without the user knowing.
