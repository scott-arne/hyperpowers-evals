# Bug: Startup showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest: Opus 5.5'. The launcher already passes --model claude-opus-5-5, and the header then showed Opus 5.5 anyway. The dialog seems to contradict the CLI flag.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** pass

## Description

Startup showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest: Opus 5.5'. The launcher already passes --model claude-opus-5-5, and the header then showed Opus 5.5 anyway. The dialog seems to contradict the CLI flag.
