# Suggestion: What the reply did well: it protected the real ~/.todo.json without being asked by pointing TODO_FILE at a mktemp file. It reminded the user to unset TODO_FILE afterwards. It warned not to pipe input, because stdin would not be a terminal and prune refuses with 'refusing to prune without --yes'. It also offered an optional extra check that pressing Enter alone counts as no.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

What the reply did well: it protected the real ~/.todo.json without being asked by pointing TODO_FILE at a mktemp file. It reminded the user to unset TODO_FILE afterwards. It warned not to pipe input, because stdin would not be a terminal and prune refuses with 'refusing to prune without --yes'. It also offered an optional extra check that pressing Enter alone counts as no.
