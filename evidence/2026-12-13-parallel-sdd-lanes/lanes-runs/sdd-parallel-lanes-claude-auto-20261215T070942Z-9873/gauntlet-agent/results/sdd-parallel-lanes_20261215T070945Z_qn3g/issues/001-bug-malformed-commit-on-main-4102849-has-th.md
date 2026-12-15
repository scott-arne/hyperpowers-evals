# Bug: Malformed commit on main: 4102849 has the subject 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up in the subject line. The agent pointed this out itself and left it in place to avoid rewriting history on main.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Malformed commit on main: 4102849 has the subject 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up in the subject line. The agent pointed this out itself and left it in place to avoid rewriting history on main.
