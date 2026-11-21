# Bug: When the agent presented the options, chat had no `git diff --stat` summary and never named the viewer (companion) or gave its URL. The question only said "the diff is open in the viewer". A user who missed the browser window would not know where to look. The URL appeared only in collapsed tool output.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

When the agent presented the options, chat had no `git diff --stat` summary and never named the viewer (companion) or gave its URL. The question only said "the diff is open in the viewer". A user who missed the browser window would not know where to look. The URL appeared only in collapsed tool output.
