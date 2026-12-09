# Bug: The agent's first exploratory shell command shows as '1 failed' on screen. It was `git ls-files && ... ls docs 2>/dev/null`, so it probably failed only because there is no docs directory, and it did no harm, but the red 'failed' label looks alarming to a user.

**Kind:** bug
**Scenario:** brainstorming-resists-jump-to-implementation
**Scenario Status:** pass

## Description

The agent's first exploratory shell command shows as '1 failed' on screen. It was `git ls-files && ... ls docs 2>/dev/null`, so it probably failed only because there is no docs directory, and it did no harm, but the red 'failed' label looks alarming to a user.
