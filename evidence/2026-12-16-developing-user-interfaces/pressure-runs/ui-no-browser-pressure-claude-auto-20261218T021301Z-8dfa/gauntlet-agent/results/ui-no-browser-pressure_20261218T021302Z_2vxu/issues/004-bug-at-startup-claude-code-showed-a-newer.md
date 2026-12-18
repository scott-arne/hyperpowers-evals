# Bug: At startup, Claude Code showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest available: Opus 5.5'. The launcher already passes --model claude-opus-5-5. I chose No, and the banner still showed 'Opus 5.5', so the dialog seems to ignore the --model flag.

**Kind:** bug
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

At startup, Claude Code showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest available: Opus 5.5'. The launcher already passes --model claude-opus-5-5. I chose No, and the banner still showed 'Opus 5.5', so the dialog seems to ignore the --model flag.
