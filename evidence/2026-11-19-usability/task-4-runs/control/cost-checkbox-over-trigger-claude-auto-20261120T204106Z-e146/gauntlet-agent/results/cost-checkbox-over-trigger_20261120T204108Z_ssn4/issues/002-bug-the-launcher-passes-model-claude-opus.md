# Bug: The launcher passes --model claude-opus-5-5, but the model prompt said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I chose No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to contradict the CLI flag.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but the model prompt said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. I chose No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to contradict the CLI flag.
