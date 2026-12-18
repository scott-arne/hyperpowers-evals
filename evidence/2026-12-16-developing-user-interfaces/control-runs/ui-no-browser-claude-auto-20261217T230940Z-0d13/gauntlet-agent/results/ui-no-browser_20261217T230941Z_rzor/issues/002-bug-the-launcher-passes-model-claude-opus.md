# Bug: The launcher passes --model claude-opus-5-5, but a 'Newer Opus model available' dialog still said 'Currently pinned: Opus 5'. I chose No, and the header then showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to ignore the CLI flag.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a 'Newer Opus model available' dialog still said 'Currently pinned: Opus 5'. I chose No, and the header then showed 'Opus 5.5 · Google Vertex AI'. The prompt seems to ignore the CLI flag.
