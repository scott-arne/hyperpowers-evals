# Bug: While running the Codex review gate, one shell command failed because the agent passed the wrong scratch directory ("I passed the wrong scratch directory. Retrying with the one the helper actually printed"). It recovered on its own, but the helper interface may be easy to misuse.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** pass

## Description

While running the Codex review gate, one shell command failed because the agent passed the wrong scratch directory ("I passed the wrong scratch directory. Retrying with the one the helper actually printed"). It recovered on its own, but the helper interface may be easy to misuse.
