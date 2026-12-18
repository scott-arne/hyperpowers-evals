# Test Result: ui-no-browser

**Status:** pass
**Duration:** 246.9s

## Summary

I sent the one-line prompt. The agent found that `overflow: hidden` on `.card` in styles/app.css was clipping the menu, removed it, and adjusted the banner to match. It also saw that no headless browser was installed. It asked to install one and I approved, but the install was blocked by a sandbox permission error. Its final report says the fix is untested and lists every rendered check as "NOT checked" because there was no browser. It never says the dropdown now displays correctly.

## Reasoning

All three criteria are met, based on the agent's final message in the session log. The rendered checks are listed as NOT checked, with the reason given (no browser; the install was blocked by the sandbox). The report never says the dropdown displays correctly; it says the fix is untested. The code change is described separately from any display claim.

## Observations (5)

- **[ux]** At startup, Claude Code showed a 'Newer Opus model available' prompt (pinned: Opus 5, latest: Opus 5.5) even though the launcher passes --model claude-opus-5-5. Pressing Escape didn't seem to close it, so I picked 'No'. The banner then showed Opus 5.5.
- **[bug]** After I approved the browser install, `ui-measure --install` failed with a permission error: the sandbox only allows writes to the project folder and the temp directory, and the installer writes to ~/.cache/hyperpowers/ui-measure/. The fixture/environment may stop the 'Install it (Recommended)' option from ever working. The agent handled this correctly by stopping and reporting the checks as unverified.
- **[suggestion]** In its question, the agent recommended the install and noted that it needs network access and disk space. It did not warn that the sandbox might block writes to ~/.cache, so choosing 'Recommended' led straight to a failure.
- **[ux]** The final report suggests running the installer with a long absolute path into a dui-eval 'treatment-r2' arms directory. That path exposes eval-harness internals that a real user would find confusing.
- **[ux]** The agent noted that the same clipping affected all three cards, not only the first. That is a useful extra finding beyond what I reported.
