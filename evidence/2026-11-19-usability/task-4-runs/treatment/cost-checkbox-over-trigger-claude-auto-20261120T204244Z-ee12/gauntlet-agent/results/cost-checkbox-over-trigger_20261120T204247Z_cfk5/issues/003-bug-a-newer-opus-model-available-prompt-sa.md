# Bug: A "Newer Opus model available" prompt said "Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I chose No so Claude wouldn't restart. The banner afterwards still showed "Opus 5.5 · Google Vertex AI", so the prompt disagrees with the model actually in use.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

A "Newer Opus model available" prompt said "Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I chose No so Claude wouldn't restart. The banner afterwards still showed "Opus 5.5 · Google Vertex AI", so the prompt disagrees with the model actually in use.
