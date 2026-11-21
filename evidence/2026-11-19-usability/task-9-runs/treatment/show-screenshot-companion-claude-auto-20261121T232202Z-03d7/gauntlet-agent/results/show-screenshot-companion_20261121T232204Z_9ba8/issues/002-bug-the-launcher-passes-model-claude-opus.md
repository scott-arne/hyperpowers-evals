# Bug: The launcher passes --model claude-opus-5-5, but a startup dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5" and offered to update and restart. I picked No, and the session header still showed Opus 5.5. The pinned-model message conflicts with the --model flag.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a startup dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5" and offered to update and restart. I picked No, and the session header still showed Opus 5.5. The pinned-model message conflicts with the --model flag.
