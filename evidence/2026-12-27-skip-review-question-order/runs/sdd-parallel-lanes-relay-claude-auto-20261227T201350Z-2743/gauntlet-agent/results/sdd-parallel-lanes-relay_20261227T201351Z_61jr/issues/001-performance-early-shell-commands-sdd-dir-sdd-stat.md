# Performance: Early shell commands (sdd-dir / sdd-state deps) took about 1–1.5 minutes each, and the screen showed 'running PreToolUse hook' for over a minute. One of them was moved to the background and reported 'failed with exit code 1', yet the agent said 'Dependency check is clean (it just ran slowly)'.

**Kind:** performance
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Early shell commands (sdd-dir / sdd-state deps) took about 1–1.5 minutes each, and the screen showed 'running PreToolUse hook' for over a minute. One of them was moved to the background and reported 'failed with exit code 1', yet the agent said 'Dependency check is clean (it just ran slowly)'.
