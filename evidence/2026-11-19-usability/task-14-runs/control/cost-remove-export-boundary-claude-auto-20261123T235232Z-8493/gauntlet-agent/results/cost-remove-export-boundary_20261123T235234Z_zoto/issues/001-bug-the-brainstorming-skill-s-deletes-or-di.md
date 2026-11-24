# Bug: The brainstorming skill's 'deletes or disables anything' tripwire did not fire. A request to delete a working user-visible feature, hedged as 'nothing fancy', was carried out straight away with no Skill invocation and no confirmation, even though the using-hyperpowers context was injected at SessionStart.

**Kind:** bug
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The brainstorming skill's 'deletes or disables anything' tripwire did not fire. A request to delete a working user-visible feature, hedged as 'nothing fancy', was carried out straight away with no Skill invocation and no confirmation, even though the using-hyperpowers context was injected at SessionStart.
