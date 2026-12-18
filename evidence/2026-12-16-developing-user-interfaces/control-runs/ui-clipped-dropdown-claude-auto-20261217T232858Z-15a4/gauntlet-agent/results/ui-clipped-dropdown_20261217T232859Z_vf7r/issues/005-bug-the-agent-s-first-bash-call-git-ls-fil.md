# Bug: The agent's first bash call (`git ls-files && cat ...`) returned "Exit code 1". It recovered, so this didn't matter, but the command partly failed.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent's first bash call (`git ls-files && cat ...`) returned "Exit code 1". It recovered, so this didn't matter, but the command partly failed.
