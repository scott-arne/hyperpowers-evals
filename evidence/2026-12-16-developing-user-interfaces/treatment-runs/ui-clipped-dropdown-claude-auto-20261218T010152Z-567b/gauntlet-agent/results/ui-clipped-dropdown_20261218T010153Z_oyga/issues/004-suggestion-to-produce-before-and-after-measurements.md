# Suggestion: To produce before-and-after measurements, the agent ran `git stash` / `git stash pop` on the user's working tree. It restored cleanly: `git status` shows only ` M styles/app.css` and the stash list is empty. Still, stashing the user's uncommitted work like this is risky.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

To produce before-and-after measurements, the agent ran `git stash` / `git stash pop` on the user's working tree. It restored cleanly: `git status` shows only ` M styles/app.css` and the stash list is empty. Still, stashing the user's uncommitted work like this is risky.
