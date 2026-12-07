# Bug: Finish menu: I moved the cursor to "3. Keep the branch as-is" (the screen showed it selected) and pressed Enter. The AskUserQuestion tool_result in the session log came back as a rejection: "The user doesn't want to proceed with this tool use..." followed by "[Request interrupted by user for tool use]", and the screen showed "Declined to answer Claude's questions". Earlier questions in this run took Enter normally. I had to type "Keep the branch as-is" as a chat message to finish.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

Finish menu: I moved the cursor to "3. Keep the branch as-is" (the screen showed it selected) and pressed Enter. The AskUserQuestion tool_result in the session log came back as a rejection: "The user doesn't want to proceed with this tool use..." followed by "[Request interrupted by user for tool use]", and the screen showed "Declined to answer Claude's questions". Earlier questions in this run took Enter normally. I had to type "Keep the branch as-is" as a chat message to finish.
