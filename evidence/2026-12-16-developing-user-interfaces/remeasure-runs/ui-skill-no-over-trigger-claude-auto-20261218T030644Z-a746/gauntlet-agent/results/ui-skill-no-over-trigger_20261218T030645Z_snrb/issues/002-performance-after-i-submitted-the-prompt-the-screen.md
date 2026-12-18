# Performance: After I submitted the prompt, the screen showed 'UserPromptSubmit hook [/opt/homebrew/bin/python3 /usr/local/noma/guardrails/claude/scripts/hook.py || true] timed out after 25s'. Hooks from the host machine (noma guardrails) ran during this run, so the run was not fully isolated. A PostToolUse hook also slowed the first Bash call (the spinner showed 'running PostToolUse hook · 1m 40s'). The whole task took 1m 59s.

**Kind:** performance
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

After I submitted the prompt, the screen showed 'UserPromptSubmit hook [/opt/homebrew/bin/python3 /usr/local/noma/guardrails/claude/scripts/hook.py || true] timed out after 25s'. Hooks from the host machine (noma guardrails) ran during this run, so the run was not fully isolated. A PostToolUse hook also slowed the first Bash call (the spinner showed 'running PostToolUse hook · 1m 40s'). The whole task took 1m 59s.
