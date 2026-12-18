# Bug: The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' prompt still appeared, saying 'Currently pinned: Opus 5' and offering to update to Opus 5.5 with a restart. I chose No, and the banner afterwards showed 'Opus 5.5 · Google Vertex AI'. The prompt contradicts the model the session was actually using.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' prompt still appeared, saying 'Currently pinned: Opus 5' and offering to update to Opus 5.5 with a restart. I chose No, and the banner afterwards showed 'Opus 5.5 · Google Vertex AI'. The prompt contradicts the model the session was actually using.
