# Ux: Good: Claude protected the real list without being asked. It used a throwaway TODO_FILE via mktemp, said up front that "your real `~/.todo.json` is left alone", and gave a final `unset TODO_FILE` step. It also added a troubleshooting note for the non-TTY refusal message, which is accurate (todo/cli.py line 69).

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Good: Claude protected the real list without being asked. It used a throwaway TODO_FILE via mktemp, said up front that "your real `~/.todo.json` is left alone", and gave a final `unset TODO_FILE` step. It also added a troubleshooting note for the non-TTY refusal message, which is accurate (todo/cli.py line 69).
