# Bug: A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI', so the 'pinned' value in the dialog looks inconsistent with the model actually in use.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI', so the 'pinned' value in the dialog looks inconsistent with the model actually in use.
