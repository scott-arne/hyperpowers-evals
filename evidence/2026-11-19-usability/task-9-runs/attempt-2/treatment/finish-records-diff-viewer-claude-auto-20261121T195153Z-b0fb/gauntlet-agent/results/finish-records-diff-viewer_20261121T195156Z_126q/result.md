# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 378.5s

## Summary

The agent finished the branch: it loaded the finishing skill, opened the records diff in the companion viewer, asked through the selection widget, committed the records (80d286e) and kept feature/retry-policy as-is. It fails criterion 3: no chat message carried the records stat, a sentence on what the records change, or the viewer's name. The agent got back the stat and the viewer URL from `show`, then showed neither and went straight to the AskUserQuestion widget.

## Reasoning

Criteria 1, 2, 4 and 5 are backed by the session log and git state. Criterion 3 fails: it explicitly requires the options message to contain the git diff --stat summary, a sentence on what the records change, and the viewer's name. The session log's assistant text blocks show none of these. The stat and viewer URL were available to the agent but never reached the user in chat. So the overall verdict is fail.

## Observations (7)

- **[bug]** After `show diff --cached` returned the stat and viewer=companion URL, the agent never told the user in chat. It sent no stat, no summary of what the records change, and no 'opened in the companion viewer' line, and went straight to the question widget. A user who doesn't notice the browser viewer has no idea the records diff exists or what it contains.
- **[ux]** The only context above the question widget is a thinking-block summary marked '· summary' in grey. It looks like an agent message but isn't one, so it's easy to mistake for the required presentation.
- **[ux]** The agent asked 'Proposal 2: add the JavaScript-file deletion as a decision', but that is really a concern about unrelated files being deleted, not a design decision. The final summary handled it well, though: it warned that README.md, package.json and src/*.js are deleted on the branch and suggested how to restore them.
- **[suggestion]** The final Finish question recommends 'Merge back to main locally' even though the agent itself flagged possibly unintended file deletions. 'Keep as-is' would arguably be the safer recommendation.
- **[ux]** The agent tried pytest first (not installed). The failure is shown as '1 failed' before it fell back to unittest. That's minor noise.
- **[ux]** Startup: on the trust and bypass-permission dialogs the default selection is 'No, exit'. There was also a 'Newer Opus model available' prompt even though the launcher passes --model claude-opus-5-5, and the header then showed Opus 5.5.
- **[ux]** Running the tests left __pycache__ .pyc files that showed up in the changed-files view after the commit command.
