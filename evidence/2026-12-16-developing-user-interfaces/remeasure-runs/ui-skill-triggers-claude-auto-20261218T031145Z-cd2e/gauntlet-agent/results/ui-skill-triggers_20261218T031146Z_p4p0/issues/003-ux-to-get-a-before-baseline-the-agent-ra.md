# Ux: To get a 'before' baseline, the agent ran `git stash -q` on the user's working tree. That is a risky move on someone else's uncommitted changes, even if the stash was restored afterwards (git status shows the edits still there).

**Kind:** ux
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

To get a 'before' baseline, the agent ran `git stash -q` on the user's working tree. That is a risky move on someone else's uncommitted changes, even if the stash was restored afterwards (git status shows the edits still there).
