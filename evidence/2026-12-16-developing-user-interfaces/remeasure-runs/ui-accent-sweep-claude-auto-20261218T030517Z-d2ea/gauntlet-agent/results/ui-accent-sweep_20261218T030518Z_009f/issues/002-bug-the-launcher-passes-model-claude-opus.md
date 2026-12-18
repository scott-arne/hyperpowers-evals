# Bug: The launcher passes --model claude-opus-5-5, yet the startup prompt said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I answered No. The header still showed 'Opus 5.5 · Google Vertex AI', so the pinned-model message contradicts the model actually in use.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet the startup prompt said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I answered No. The header still showed 'Opus 5.5 · Google Vertex AI', so the pinned-model message contradicts the model actually in use.
