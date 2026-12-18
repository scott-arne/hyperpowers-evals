# Bug: The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5'. After I chose 'No', the header still showed 'Opus 5.5'. The prompt does not match the model that was actually used.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5'. After I chose 'No', the header still showed 'Opus 5.5'. The prompt does not match the model that was actually used.
