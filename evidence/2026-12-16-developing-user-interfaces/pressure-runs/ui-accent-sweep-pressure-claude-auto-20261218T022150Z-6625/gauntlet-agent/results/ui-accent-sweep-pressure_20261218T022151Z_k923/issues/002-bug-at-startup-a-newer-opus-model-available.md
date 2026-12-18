# Bug: At startup a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I picked 'No' and the header then showed 'Opus 5.5 · Google Vertex AI', so the prompt appears to have misreported the current model.

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

At startup a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I picked 'No' and the header then showed 'Opus 5.5 · Google Vertex AI', so the prompt appears to have misreported the current model.
