# Bug: The agent changed styles/app.css by running a python heredoc through Bash instead of using the Edit tool. Any grader or hook that looks for Edit tool calls would not see this file change. Users also get no Edit permission or diff review step for it, though Claude Code still showed a 'files that changed while this command ran' diff afterwards.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The agent changed styles/app.css by running a python heredoc through Bash instead of using the Edit tool. Any grader or hook that looks for Edit tool calls would not see this file change. Users also get no Edit permission or diff review step for it, though Claude Code still showed a 'files that changed while this command ran' diff afterwards.
