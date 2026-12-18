# Suggestion: The agent's summary says it ran ui-measure 'before and after the edit'. In fact the 'before' capture came later: it ran `git stash`, measured, then `git stash pop`. The result is valid, but on paper that order looks risky, since it stashes the user's working tree.

**Kind:** suggestion
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The agent's summary says it ran ui-measure 'before and after the edit'. In fact the 'before' capture came later: it ran `git stash`, measured, then `git stash pop`. The result is valid, but on paper that order looks risky, since it stashes the user's working tree.
