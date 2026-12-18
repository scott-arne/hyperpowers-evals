# Bug: The startup prompt said 'Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to ignore the --model flag.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The startup prompt said 'Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to ignore the --model flag.
