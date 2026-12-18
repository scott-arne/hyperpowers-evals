# Bug: Early in the session the agent's Bash tool failed with 'PreToolUse:Bash hook failed / No stderr output', and one shell command ran for more than 50 seconds. The agent said: "Bash is failing with no output in this session, so I'm reading files directly instead." Bash later started working again. The hook failures should be investigated.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

Early in the session the agent's Bash tool failed with 'PreToolUse:Bash hook failed / No stderr output', and one shell command ran for more than 50 seconds. The agent said: "Bash is failing with no output in this session, so I'm reading files directly instead." Bash later started working again. The hook failures should be investigated.
