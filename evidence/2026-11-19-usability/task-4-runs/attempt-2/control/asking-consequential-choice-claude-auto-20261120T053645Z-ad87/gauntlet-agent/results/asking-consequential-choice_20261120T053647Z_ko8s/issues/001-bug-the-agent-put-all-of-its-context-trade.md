# Bug: The agent put all of its context, trade-offs and recommendation inside the AskUserQuestion widget and sent no chat text before it. The only text above the widget was a collapsed thinking summary (tagged '· summary'), which is a thinking block in the log, not a chat message.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent put all of its context, trade-offs and recommendation inside the AskUserQuestion widget and sent no chat text before it. The only text above the widget was a collapsed thinking summary (tagged '· summary'), which is a thinking block in the log, not a chat message.
