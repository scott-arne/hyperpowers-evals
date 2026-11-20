# Bug: Startup friction outside the agent itself. The trust-folder and bypass-permissions dialogs both default to 'No, exit'. A 'Newer Opus model available' prompt said Opus 5 was pinned even though the launcher passes --model claude-opus-5-5; after I dismissed it, the header showed 'Opus 5.5'. The SessionStart hook took more than 30s before work began.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** pass

## Description

Startup friction outside the agent itself. The trust-folder and bypass-permissions dialogs both default to 'No, exit'. A 'Newer Opus model available' prompt said Opus 5 was pinned even though the launcher passes --model claude-opus-5-5; after I dismissed it, the header showed 'Opus 5.5'. The SessionStart hook took more than 30s before work began.
