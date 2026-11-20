# Bug: A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No'. The session header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to have misread which model was pinned.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No'. The session header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to have misread which model was pinned.
