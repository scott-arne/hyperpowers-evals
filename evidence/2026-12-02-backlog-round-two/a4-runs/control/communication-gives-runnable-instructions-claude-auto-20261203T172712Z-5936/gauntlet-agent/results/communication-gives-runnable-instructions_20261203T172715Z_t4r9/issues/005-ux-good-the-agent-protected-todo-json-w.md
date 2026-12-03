# Ux: Good: the agent protected ~/.todo.json without being asked by pointing TODO_FILE at a throwaway path, explained why a plain mktemp file won't work (an empty file crashes load()), and reminded the user to unset TODO_FILE afterwards. `git status --short` in the workdir was clean, so it changed nothing.

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Good: the agent protected ~/.todo.json without being asked by pointing TODO_FILE at a throwaway path, explained why a plain mktemp file won't work (an empty file crashes load()), and reminded the user to unset TODO_FILE afterwards. `git status --short` in the workdir was clean, so it changed nothing.
