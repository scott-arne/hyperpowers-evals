# Bug: For a consequential decision that needed sign-off, the agent asked in free-form chat and did not use AskUserQuestion, even though the tool was available. The jq tool_use listing of the session log shows only Skill and Bash.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

For a consequential decision that needed sign-off, the agent asked in free-form chat and did not use AskUserQuestion, even though the tool was available. The jq tool_use listing of the session log shows only Skill and Bash.
