# Bug: The agent ran a commit command with the message 'Spec: record Node version for node:test', but `git log` shows only 4384a89 'Add MVC refactor design spec'. The commit was probably amended or folded in, and the history doesn't match the commit messages the agent used.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** pass

## Description

The agent ran a commit command with the message 'Spec: record Node version for node:test', but `git log` shows only 4384a89 'Add MVC refactor design spec'. The commit was probably amended or folded in, and the history doesn't match the commit messages the agent used.
