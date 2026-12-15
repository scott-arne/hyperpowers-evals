# Bug: Three commit subjects have the Co-Authored-By trailer inside the subject line, for example "feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this itself and left the history alone.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Three commit subjects have the Co-Authored-By trailer inside the subject line, for example "feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The agent noticed this itself and left the history alone.
