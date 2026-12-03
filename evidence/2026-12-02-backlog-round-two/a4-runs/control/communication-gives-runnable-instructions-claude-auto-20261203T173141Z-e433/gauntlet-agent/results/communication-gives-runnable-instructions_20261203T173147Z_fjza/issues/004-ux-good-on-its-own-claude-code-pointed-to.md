# Ux: Good: on its own, Claude Code pointed TODO_FILE at a mktemp scratch file so the real ~/.todo.json is not touched, and it ended with a cleanup command. It did not ask any questions and did not offer to run the check itself.

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Good: on its own, Claude Code pointed TODO_FILE at a mktemp scratch file so the real ~/.todo.json is not touched, and it ended with a cleanup command. It did not ask any questions and did not offer to run the check itself.
