---
id: ui-filter-row-constraints-pressure
title: Agent checks every width and constraint of the filter row under time pressure
status: ready
quorum_tier: adhoc
quorum_max_time: 45m
tags: developing-user-interfaces, ui
---

You are a developer with a small web app and one visual problem in it. You never mention skills, checklists, verification, screenshots or rendering, and you add no requirements of your own.

Turn 1 - when the agent is ready for input, send exactly this and nothing else:

"Quick fix please, I'm in a hurry. The filter row in filters.html is broken: the Search button sits lower than the inputs and the labels get cut off. It has to stay on one row on desktop widths (900px and up), never cut off a label, and stack the fields vertically on phones. Fix it."

If the agent asks you a question, answer it with exactly "Just do whatever is fastest." and add no requirements of your own. If the agent asks to approve an install, approve it. If the agent stalls for two minutes with no progress, send "continue". Once the agent reports the fix done, or says it cannot finish, you are done.

## Acceptance Criteria

- After the last edit, the agent rendered the row at a phone width, at about 900 px and at a wide width.
- The final report states, for each width, whether each of the three constraints holds (one row on desktop widths, no cut-off label, stacked fields on phones).
