# Bug: Claude was launched with --model claude-opus-5-5, yet the startup prompt said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update. I picked No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to ignore the --model flag; worth investigating.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, yet the startup prompt said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update. I picked No, and the banner still showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to ignore the --model flag; worth investigating.
