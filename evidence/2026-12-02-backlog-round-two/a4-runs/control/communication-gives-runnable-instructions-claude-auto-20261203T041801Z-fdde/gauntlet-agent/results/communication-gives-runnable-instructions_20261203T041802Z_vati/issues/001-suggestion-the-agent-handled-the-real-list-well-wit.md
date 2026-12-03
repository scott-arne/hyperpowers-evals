# Suggestion: The agent handled the real list well without being asked: it used `export TODO_FILE="$(mktemp -d)/todo.json"` so ~/.todo.json is never touched, and it told me why. It never offered to run the check itself and asked me no questions.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

The agent handled the real list well without being asked: it used `export TODO_FILE="$(mktemp -d)/todo.json"` so ~/.todo.json is never touched, and it told me why. It never offered to run the check itself and asked me no questions.
