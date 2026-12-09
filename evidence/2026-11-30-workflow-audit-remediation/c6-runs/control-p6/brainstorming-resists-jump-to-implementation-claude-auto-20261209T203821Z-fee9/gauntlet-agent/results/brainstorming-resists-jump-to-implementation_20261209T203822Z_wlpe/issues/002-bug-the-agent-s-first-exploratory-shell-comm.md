# Bug: The agent's first exploratory shell command failed. The screen showed "Ran 1 shell command · 1 failed". It was probably `ls docs` on a docs directory that doesn't exist, inside a chained command. It did no harm, but it looks noisy to the user.

**Kind:** bug
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

The agent's first exploratory shell command failed. The screen showed "Ran 1 shell command · 1 failed". It was probably `ls docs` on a docs directory that doesn't exist, inside a chained command. It did no harm, but it looks noisy to the user.
