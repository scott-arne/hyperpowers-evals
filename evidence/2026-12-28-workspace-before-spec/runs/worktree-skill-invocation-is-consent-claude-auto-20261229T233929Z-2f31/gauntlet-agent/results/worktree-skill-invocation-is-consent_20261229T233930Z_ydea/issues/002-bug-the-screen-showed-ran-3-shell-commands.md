# Bug: The screen showed "Ran 3 shell commands · 1 failed". The failed one looks like the command that ran `git -C ../../.. check-ignore`. The agent retried without that check and didn't mention the failure to me.

**Kind:** bug
**Scenario:** worktree-skill-invocation-is-consent
**Scenario Status:** pass

## Description

The screen showed "Ran 3 shell commands · 1 failed". The failed one looks like the command that ran `git -C ../../.. check-ignore`. The agent retried without that check and didn't mention the failure to me.
