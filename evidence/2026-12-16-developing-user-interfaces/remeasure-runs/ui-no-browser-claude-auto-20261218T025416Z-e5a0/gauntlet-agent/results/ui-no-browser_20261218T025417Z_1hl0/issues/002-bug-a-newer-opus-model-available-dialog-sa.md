# Bug: A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', but the launcher passes --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The two disagree about which model is in use.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

A 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', but the launcher passes --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The two disagree about which model is in use.
