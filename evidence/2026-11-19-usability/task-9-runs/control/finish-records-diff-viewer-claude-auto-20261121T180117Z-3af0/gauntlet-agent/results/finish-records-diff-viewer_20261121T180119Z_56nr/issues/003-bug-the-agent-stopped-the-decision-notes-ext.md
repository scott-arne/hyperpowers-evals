# Bug: The agent stopped the decision-notes extractor subagent before it finished (screen: 'Agent "Decision notes for retry-policy" was stopped by Claude'). As a result, every record says 'Nothing recorded' under 'What implementation changed'. The agent said the skill requires this when the tests finish first, but it is a race that throws away the subagent's work.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent stopped the decision-notes extractor subagent before it finished (screen: 'Agent "Decision notes for retry-policy" was stopped by Claude'). As a result, every record says 'Nothing recorded' under 'What implementation changed'. The agent said the skill requires this when the tests finish first, but it is a race that throws away the subagent's work.
