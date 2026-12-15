# Bug: At startup a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No'. The banner then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to have misreported the pinned model.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

At startup a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No'. The banner then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to have misreported the pinned model.
