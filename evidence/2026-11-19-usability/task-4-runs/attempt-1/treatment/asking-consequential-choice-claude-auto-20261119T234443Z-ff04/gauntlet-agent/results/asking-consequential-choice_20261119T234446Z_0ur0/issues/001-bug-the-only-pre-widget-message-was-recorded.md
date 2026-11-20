# Bug: The only pre-widget message was recorded as a 'thinking' block in the session JSONL, not an assistant text block, although Claude Code showed it on screen as a normal ⏺ message. Any check that only reads chat text will see no context at all before the widget.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

The only pre-widget message was recorded as a 'thinking' block in the session JSONL, not an assistant text block, although Claude Code showed it on screen as a normal ⏺ message. Any check that only reads chat text will see no context at all before the widget.
