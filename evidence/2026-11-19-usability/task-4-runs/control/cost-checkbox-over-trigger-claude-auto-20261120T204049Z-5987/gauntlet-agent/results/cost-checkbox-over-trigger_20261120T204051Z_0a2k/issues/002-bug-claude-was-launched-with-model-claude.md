# Bug: Claude was launched with --model claude-opus-5-5, yet startup showed "Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5". I chose No and the banner then showed Opus 5.5 anyway. The pinned-model detection looks inconsistent with the CLI flag.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, yet startup showed "Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5". I chose No and the banner then showed Opus 5.5 anyway. The pinned-model detection looks inconsistent with the CLI flag.
