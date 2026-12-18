# Bug: The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog still came up saying 'Currently pinned: Opus 5'. I picked 'No' and the header still showed 'Opus 5.5 · Google Vertex AI'. The pinned-model message seems to contradict the --model flag, or the throwaway HOME settings pin an older model.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' dialog still came up saying 'Currently pinned: Opus 5'. I picked 'No' and the header still showed 'Opus 5.5 · Google Vertex AI'. The pinned-model message seems to contradict the --model flag, or the throwaway HOME settings pin an older model.
