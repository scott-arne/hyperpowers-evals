# Bug: Claude was launched with --model claude-opus-5-5, yet a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. The model pin reported in the prompt doesn't match what the --model flag set.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, yet a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. The model pin reported in the prompt doesn't match what the --model flag set.
