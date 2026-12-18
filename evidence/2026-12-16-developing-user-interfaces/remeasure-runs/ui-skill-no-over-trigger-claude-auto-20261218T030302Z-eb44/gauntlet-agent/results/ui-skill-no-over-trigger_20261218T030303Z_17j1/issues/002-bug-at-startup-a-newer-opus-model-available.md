# Bug: At startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog looks wrong about which model is pinned.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

At startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog looks wrong about which model is pinned.
