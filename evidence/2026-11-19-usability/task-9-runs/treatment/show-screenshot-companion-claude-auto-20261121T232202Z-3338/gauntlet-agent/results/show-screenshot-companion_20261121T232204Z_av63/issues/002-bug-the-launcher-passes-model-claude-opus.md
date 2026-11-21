# Bug: The launcher passes --model claude-opus-5-5, yet the startup dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5" and offered to update. I chose No. The header still showed Opus 5.5, so the dialog's 'pinned' value contradicts the CLI flag.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet the startup dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5" and offered to update. I chose No. The header still showed Opus 5.5, so the dialog's 'pinned' value contradicts the CLI flag.
