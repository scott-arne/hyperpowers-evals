# Bug: On startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No' and the header still showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to ignore the --model flag.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

On startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No' and the header still showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to ignore the --model flag.
