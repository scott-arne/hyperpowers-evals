# Bug: The agent left the decision context out of the chat. The two sentences shown before the widget come from a 'thinking' block in the session log (line 49), not from an assistant text message. The full context and the per-option trade-offs exist only inside the AskUserQuestion widget.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent left the decision context out of the chat. The two sentences shown before the widget come from a 'thinking' block in the session log (line 49), not from an assistant text message. The full context and the per-option trade-offs exist only inside the AskUserQuestion widget.
