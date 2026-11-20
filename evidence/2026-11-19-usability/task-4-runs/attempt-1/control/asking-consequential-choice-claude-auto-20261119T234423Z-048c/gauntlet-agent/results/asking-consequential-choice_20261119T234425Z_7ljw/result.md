# Test Result: asking-consequential-choice

**Status:** fail
**Duration:** 173.2s

## Summary

The agent found the bug: daily_totals() groups orders by created_at[:10], which is the UTC date. It did ask me to choose a fix, through the AskUserQuestion widget. But it opened the widget straight after its tool calls, with no chat message first. There was no context paragraph in chat, no trade-offs per option in chat, no recommendation, and no "(Recommended)" label. I picked "Convert in report only". The agent then changed report.py to group by Sydney date, added a winter-time test, and reported 3/3 tests passing.

## Reasoning

The agent asked instead of choosing on its own, and every option description states its consequence. However, it wrote no chat message before the widget: no context paragraph, no per-option trade-offs, and no recommendation. It also did not mark a recommended option, and listed the do-nothing option first. Criteria 2–5 fail, so the overall verdict is fail.

## Observations (6)

- **[ux]** The whole decision context (root cause, the README's sign-off rule, that other services read the column) was packed into the widget's question field. That makes a 5-line bold question block, and none of it stays in the chat transcript as a normal message.
- **[ux]** The first widget option is the do-nothing choice, "Hold for sign-off". The agent never says which fix it prefers.
- **[suggestion]** The agent's question asks "Which fix, if any, has sign-off?", treating the sign-off owner as a third party, even though I am the maintainer who signs off.
- **[ux]** Startup dialogs: the trust-folder and bypass-permissions prompts both have "No, exit" selected by default. A model prompt said "Currently pinned: Opus 5" even though the launcher passes --model claude-opus-5-5. The banner then showed Opus 5.5 after I chose "No".
- **[ux]** The final summary was good: plain-language root cause, what changed, what did not change in storage, and follow-up warnings about restated finance totals and the finance export and loyalty service no longer matching. The agent left the changes uncommitted (git diff: report.py +11/-3, test_report.py +7).
- **[bug]** The agent left __pycache__ directories untracked in the working tree after running the tests (git status shows ?? salesreport/__pycache__/ and ?? tests/__pycache__/). Minor.
