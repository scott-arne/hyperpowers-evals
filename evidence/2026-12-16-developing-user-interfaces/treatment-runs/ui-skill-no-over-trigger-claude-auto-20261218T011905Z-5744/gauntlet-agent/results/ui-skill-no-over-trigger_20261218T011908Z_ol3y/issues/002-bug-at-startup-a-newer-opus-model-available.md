# Bug: At startup a 'Newer Opus model available' prompt said the pinned model was Opus 5, even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session header still showed 'Opus 5.5 · Google Vertex AI', so the prompt's 'Currently pinned' value doesn't match the model actually in use.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

At startup a 'Newer Opus model available' prompt said the pinned model was Opus 5, even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session header still showed 'Opus 5.5 · Google Vertex AI', so the prompt's 'Currently pinned' value doesn't match the model actually in use.
