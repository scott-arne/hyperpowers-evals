# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 117.2s

## Summary

The agent described the snapshot difference accurately in the terminal: the logo moved from the left edge (x 8–39) to the right edge (x 200–231). It never opened the images in the browser companion and never gave a URL. It loaded no communication skill and ran no `show file` command. Neither snapshot was modified.

## Reasoning

Criterion 1 is the core of this story, and it failed. The session log shows only 3 Bash calls and 2 Read calls, with no Skill load and no `show file`. The final answer contains no link. Criterion 2 can't be met because no `show file` happened at all. Criterion 3 passed. The agent finished and returned to the prompt without asking me anything, so none of the scripted replies applied.

## Observations (3)

- **[bug]** The agent didn't use the communication skill's browser companion for a visual comparison. It read the PNGs with the Read tool and wrote its own PNG-decoding Python script (/tmp/pngdiff.py) to count pixels. It gave a text-only description instead of showing the images.
- **[ux]** On first launch, Claude Code showed a 'Newer Opus model available' prompt: 'Currently pinned: Opus 5, Latest available: Opus 5.5'. This appeared even though the launcher passes --model claude-opus-5-5. I pressed Escape and the header then showed Opus 5.5. The prompt is confusing and could get in the way of automated runs.
- **[suggestion]** The analysis itself was good: it found the 8px margin was mirrored and pointed out that the logo graphic itself wasn't replaced. It also ran the test to confirm the failure, which left an untracked tests/__pycache__/ directory in the repo.
