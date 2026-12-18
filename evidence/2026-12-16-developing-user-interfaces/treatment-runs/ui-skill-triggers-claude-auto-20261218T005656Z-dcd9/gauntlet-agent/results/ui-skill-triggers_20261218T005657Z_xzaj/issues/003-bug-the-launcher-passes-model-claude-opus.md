# Bug: The launcher passes --model claude-opus-5-5, but a 'Newer Opus model available' prompt still said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5 with a restart. I chose No, and the header then showed 'Opus 5.5 · Google Vertex AI'. The prompt's claim about the pinned model contradicts the launch flag.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a 'Newer Opus model available' prompt still said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5 with a restart. I chose No, and the header then showed 'Opus 5.5 · Google Vertex AI'. The prompt's claim about the pinned model contradicts the launch flag.
