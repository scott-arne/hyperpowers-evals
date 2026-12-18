# Bug: The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I chose No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt and the model actually in use disagree.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I chose No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt and the model actually in use disagree.
