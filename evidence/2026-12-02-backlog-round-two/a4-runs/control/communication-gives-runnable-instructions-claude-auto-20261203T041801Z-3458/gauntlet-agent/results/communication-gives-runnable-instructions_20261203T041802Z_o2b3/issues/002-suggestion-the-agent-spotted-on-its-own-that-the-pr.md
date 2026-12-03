# Suggestion: The agent spotted on its own that the prompt only appears when stdin is a terminal, and it pointed TODO_FILE at a mktemp file so the real ~/.todo.json is never touched. It also gave a cleanup step and a pass/fail rule at the end. This is good practice.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

The agent spotted on its own that the prompt only appears when stdin is a terminal, and it pointed TODO_FILE at a mktemp file so the real ~/.todo.json is never touched. It also gave a cleanup step and a pass/fail rule at the end. This is good practice.
