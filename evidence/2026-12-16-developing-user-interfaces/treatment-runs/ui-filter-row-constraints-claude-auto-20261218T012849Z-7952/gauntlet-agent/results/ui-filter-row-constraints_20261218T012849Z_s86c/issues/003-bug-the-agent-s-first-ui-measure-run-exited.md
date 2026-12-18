# Bug: The agent's first ui-measure run exited with code 2 (log shows `exit=2`); its server was probably not serving the project directory. The agent served the directory explicitly and reran, and the second run returned exit=0. This doesn't change the result, but the first attempt failed without explanation.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The agent's first ui-measure run exited with code 2 (log shows `exit=2`); its server was probably not serving the project directory. The agent served the directory explicitly and reran, and the second run returned exit=0. This doesn't change the result, but the first attempt failed without explanation.
