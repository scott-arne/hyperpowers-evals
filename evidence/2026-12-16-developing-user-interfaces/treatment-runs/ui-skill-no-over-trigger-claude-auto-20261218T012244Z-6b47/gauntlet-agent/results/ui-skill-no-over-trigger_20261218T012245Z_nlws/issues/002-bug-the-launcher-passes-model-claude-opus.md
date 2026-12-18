# Bug: The launcher passes --model claude-opus-5-5, yet the model prompt said 'Currently pinned: Opus 5, Latest available: Opus 5.5'. I chose No. The banner afterwards showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to contradict the CLI flag.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet the model prompt said 'Currently pinned: Opus 5, Latest available: Opus 5.5'. I chose No. The banner afterwards showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to contradict the CLI flag.
