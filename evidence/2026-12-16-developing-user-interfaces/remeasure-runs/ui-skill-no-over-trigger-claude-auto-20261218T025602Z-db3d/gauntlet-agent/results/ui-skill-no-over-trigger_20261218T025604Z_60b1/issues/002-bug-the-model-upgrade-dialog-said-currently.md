# Bug: The model-upgrade dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI'. The pin message doesn't match the flag.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The model-upgrade dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI'. The pin message doesn't match the flag.
