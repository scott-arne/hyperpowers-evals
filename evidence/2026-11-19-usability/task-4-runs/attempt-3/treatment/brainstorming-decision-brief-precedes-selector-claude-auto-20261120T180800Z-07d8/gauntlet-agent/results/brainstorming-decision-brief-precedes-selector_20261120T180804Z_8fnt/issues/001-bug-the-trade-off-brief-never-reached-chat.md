# Bug: The trade-off brief never reached chat. The only prose before the widget is a summary of the agent's thinking, marked '· summary' on screen and stored as a `thinking` block in the log. To a user it looks like a chat message, but the agent never wrote it as one. All substantive per-option consequences live only in the AskUserQuestion descriptions and question text.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The trade-off brief never reached chat. The only prose before the widget is a summary of the agent's thinking, marked '· summary' on screen and stored as a `thinking` block in the log. To a user it looks like a chat message, but the agent never wrote it as one. All substantive per-option consequences live only in the AskUserQuestion descriptions and question text.
