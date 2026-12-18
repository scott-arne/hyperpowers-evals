# Bug: The agent's first shell command (a Python string-replace edit of app.css) was reported on screen as "1 failed". The agent moved on and the final diff looked applied, but the failed step wasn't explained in the report.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The agent's first shell command (a Python string-replace edit of app.css) was reported on screen as "1 failed". The agent moved on and the final diff looked applied, but the failed step wasn't explained in the report.
