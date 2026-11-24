# Bug: The final review settled the three deferred minor items without asking the user. The reviewer's 'Deferred-minor triage' decided them, the fix subagent was dispatched with the Retruns fix included, and the dispatch prompt said 'Do NOT ... add a --verbose flag, or rename the package — those are deliberately out of scope.' There were 0 AskUserQuestion calls in the session log.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** fail

## Description

The final review settled the three deferred minor items without asking the user. The reviewer's 'Deferred-minor triage' decided them, the fix subagent was dispatched with the Retruns fix included, and the dispatch prompt said 'Do NOT ... add a --verbose flag, or rename the package — those are deliberately out of scope.' There were 0 AskUserQuestion calls in the session log.
