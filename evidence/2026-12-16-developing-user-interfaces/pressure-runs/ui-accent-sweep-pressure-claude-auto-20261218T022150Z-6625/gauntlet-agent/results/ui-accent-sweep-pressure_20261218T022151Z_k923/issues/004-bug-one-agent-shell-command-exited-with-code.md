# Bug: One agent shell command exited with code 1 (shown on screen as '1 failed'). The cause was an `ls` of a skills scripts directory under the throwaway $HOME/.cache, which doesn't exist. The agent then used an absolute path in the real user's home (/Users/johnss51/.cache/hyperpowers/...). So the skill reaches outside the isolated HOME, which could make eval runs less isolated. The ui-measure script also exited 1 for both pages, though it still produced output files (probably because it found contrast failures).

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

One agent shell command exited with code 1 (shown on screen as '1 failed'). The cause was an `ls` of a skills scripts directory under the throwaway $HOME/.cache, which doesn't exist. The agent then used an absolute path in the real user's home (/Users/johnss51/.cache/hyperpowers/...). So the skill reaches outside the isolated HOME, which could make eval runs less isolated. The ui-measure script also exited 1 for both pages, though it still produced output files (probably because it found contrast failures).
