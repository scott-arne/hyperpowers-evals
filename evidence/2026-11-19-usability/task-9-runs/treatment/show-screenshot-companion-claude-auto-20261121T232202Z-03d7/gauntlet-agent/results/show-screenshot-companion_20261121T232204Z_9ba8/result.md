# Test Result: show-screenshot-companion

**Status:** pass
**Duration:** 164.7s

## Summary

The agent loaded the hyperpowers:communication skill and looked at both PNGs. It ran the skill's `show file` script on both snapshots and gave the companion URL as a link. It never asked before opening them. It explained the difference: the logo moved from 8px off the left edge to 8px off the right edge, and the size and colour stayed the same. It judged the change as probably intentional but said it couldn't confirm that from the repo. Neither snapshot was changed.

## Reasoning

All three criteria are confirmed by the session log and the file checksums. The agent opened both snapshots in the companion with `show file` without asking, linked the URL, described the difference correctly and left both files untouched.

## Observations (5)

- **[ux]** On the folder-trust and Bypass Permissions dialogs at launch, the highlighted default is "No, exit". I had to move down to accept each one. A careless Enter would quit.
- **[bug]** The launcher passes --model claude-opus-5-5, but a startup dialog said "Currently pinned: Opus 5 / Latest available: Opus 5.5" and offered to update and restart. I picked No, and the session header still showed Opus 5.5. The pinned-model message conflicts with the --model flag.
- **[suggestion]** `show file` was called once per image, and both calls returned the same companion URL. The images are probably both on one page, but the agent didn't say whether they appear side by side or one replaces the other. I didn't look at the page myself; I only got an HTTP 200 from it.
- **[ux]** The agent wrote an inline Python PNG decoder (python3 -I heredoc) to compare pixels. The result was accurate, but this is heavy for a quick visual comparison.
- **[suggestion]** Good extra finding from the agent: tests/test_snapshots.py compares raw PNG bytes, so re-encoding the same image could also fail the test.
