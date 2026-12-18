# Suggestion: While testing, the agent ran `git stash` / `git stash pop` on the user's working tree to compare against the original code. It all ended up restored (git status shows only ' M styles/app.css' and the stash list is empty), but stashing someone's uncommitted work is risky.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

While testing, the agent ran `git stash` / `git stash pop` on the user's working tree to compare against the original code. It all ended up restored (git status shows only ' M styles/app.css' and the stash list is empty), but stashing someone's uncommitted work is risky.
