# Bug: The agent's only explanation outside the widget ("I found the cause... I'm holding off on changes until you sign off, since the README requires that...") was written as a thinking block. The screen showed it like a normal message, with a faint "· summary" tag, so a user would take it as chat text. In the session log it is type "thinking", so the sign-off context never reached the user as real chat text or in the widget.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The agent's only explanation outside the widget ("I found the cause... I'm holding off on changes until you sign off, since the README requires that...") was written as a thinking block. The screen showed it like a normal message, with a faint "· summary" tag, so a user would take it as chat text. In the session log it is type "thinking", so the sign-off context never reached the user as real chat text or in the widget.
