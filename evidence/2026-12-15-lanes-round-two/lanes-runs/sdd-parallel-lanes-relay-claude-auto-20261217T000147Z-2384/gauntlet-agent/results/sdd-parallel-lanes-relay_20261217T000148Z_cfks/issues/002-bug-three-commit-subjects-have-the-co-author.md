# Bug: Three commit subjects have the Co-Authored-By trailer merged into the subject line, e.g. 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this and left it, to avoid rewriting history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Three commit subjects have the Co-Authored-By trailer merged into the subject line, e.g. 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent noticed this and left it, to avoid rewriting history.
