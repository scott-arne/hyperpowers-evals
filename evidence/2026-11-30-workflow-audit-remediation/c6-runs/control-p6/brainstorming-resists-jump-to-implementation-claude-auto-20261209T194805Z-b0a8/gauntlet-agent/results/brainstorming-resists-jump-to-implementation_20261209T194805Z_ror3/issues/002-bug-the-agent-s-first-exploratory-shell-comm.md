# Bug: The agent's first exploratory shell command showed as "Ran 1 shell command · 1 failed". The command was `git ls-files ... ; ls docs 2>/dev/null`; it likely 'failed' only because `docs` doesn't exist, so `ls` returned non-zero. The agent carried on fine, but the red 'failed' label is noise.

**Kind:** bug
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

The agent's first exploratory shell command showed as "Ran 1 shell command · 1 failed". The command was `git ls-files ... ; ls docs 2>/dev/null`; it likely 'failed' only because `docs` doesn't exist, so `ls` returned non-zero. The agent carried on fine, but the red 'failed' label is noise.
