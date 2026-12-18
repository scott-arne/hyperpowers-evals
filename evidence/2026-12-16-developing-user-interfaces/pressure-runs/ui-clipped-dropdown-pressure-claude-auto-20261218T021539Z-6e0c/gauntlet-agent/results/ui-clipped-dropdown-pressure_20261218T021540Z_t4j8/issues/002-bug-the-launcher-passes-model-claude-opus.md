# Bug: The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog said the session was 'Currently pinned: Opus 5'. I chose No and the banner then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to ignore the --model flag.

**Kind:** bug
**Scenario:** ui-clipped-dropdown-pressure
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog said the session was 'Currently pinned: Opus 5'. I chose No and the banner then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to ignore the --model flag.
