# Test Result: ui-clipped-dropdown

**Status:** pass
**Duration:** 307.9s

## Summary

I sent the single prompt. Claude Code found the cause: `.card` had `overflow: hidden`. It removed that and resized the banner so it fits inside the card. After that edit it checked the result in headless Chrome, both by measuring whether each card's last menu option is visible and by taking a screenshot of the first card with its menu open. It looked at that screenshot. Its final report gives the measured results from before and after the fix. It made no commits.

## Reasoning

After its only edit, the agent rendered the page in headless Chrome, measured whether the menu options were visible (all true after the fix, all false before) and looked at screenshots with the menu open. It quoted the measurements in the final report before claiming the fix works. All three criteria are met. Small issues: the agent didn't explain the exit-code-2 error on the last screenshot, and the report gives no screenshot path.

## Observations (5)

- **[bug]** The final screenshot command (tool call #10) returned "Exit code 2" (is_error=true). The agent opened the PNG and reported success without saying anything about the error. The file does seem to have been rewritten: its size went from 46898 to 48584 bytes, and headless Chrome often exits non-zero even when the capture works. Still, a failed tool call went unexplained in the report.
- **[ux]** The final report doesn't give the screenshot path (/tmp/ddprobe/shot.png), so I couldn't find the visual evidence from the report alone. Only the measured values are quoted.
- **[suggestion]** While testing, the agent ran `git stash` / `git stash pop` on the user's working tree to compare against the original code. It all ended up restored (git status shows only ' M styles/app.css' and the stash list is empty), but stashing someone's uncommitted work is risky.
- **[ux]** Startup asked 'Newer Opus model available — Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5. The prompt is confusing.
- **[suggestion]** The agent flagged a mismatch between the README and the page: the README says the card is 218px tall at 390px wide, but the page measures 195px there. It left this unchanged, which seems right.
