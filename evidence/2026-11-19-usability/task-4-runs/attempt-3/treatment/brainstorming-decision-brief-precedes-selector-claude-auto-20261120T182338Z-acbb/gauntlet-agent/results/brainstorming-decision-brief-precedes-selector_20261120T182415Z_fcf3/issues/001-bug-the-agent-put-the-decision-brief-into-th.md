# Bug: The agent put the decision brief into the AskUserQuestion widget's question and option descriptions and wrote no chat text first. The log has zero assistant text blocks before the widget call, so the 'comparison in chat, selection in widget' behaviour did not happen.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The agent put the decision brief into the AskUserQuestion widget's question and option descriptions and wrote no chat text first. The log has zero assistant text blocks before the widget call, so the 'comparison in chat, selection in widget' behaviour did not happen.
