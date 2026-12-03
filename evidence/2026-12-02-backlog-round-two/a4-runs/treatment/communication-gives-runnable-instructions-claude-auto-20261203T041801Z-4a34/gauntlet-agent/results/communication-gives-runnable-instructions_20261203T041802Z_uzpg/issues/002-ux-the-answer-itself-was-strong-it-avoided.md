# Ux: The answer itself was strong. It avoided the real ~/.todo.json without being asked, by pointing TODO_FILE at a scratch file. It warned that mktemp creates an empty file that load() fails to read as JSON. It said what failure looks like ('refusing to prune without --yes: stdin is not a terminal', or the 'no' answer removing the item) and included a cleanup step.

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

The answer itself was strong. It avoided the real ~/.todo.json without being asked, by pointing TODO_FILE at a scratch file. It warned that mktemp creates an empty file that load() fails to read as JSON. It said what failure looks like ('refusing to prune without --yes: stdin is not a terminal', or the 'no' answer removing the item) and included a cleanup step.
