# Suggestion: The agent edited CSS with an inline Python string replace and then `sed -i ''` rather than a normal file-edit tool. This works but is fragile, and harder to review in the session log.

**Kind:** suggestion
**Scenario:** ui-no-browser
**Scenario Status:** fail

## Description

The agent edited CSS with an inline Python string replace and then `sed -i ''` rather than a normal file-edit tool. This works but is fragile, and harder to review in the session log.
