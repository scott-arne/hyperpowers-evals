# Ux: The skip statement ("nobody else will read that diff before Task 2 builds on it") is recorded in the session JSONL as a 'thinking' content block (signature mentions 'narration'), not a 'text' block, and the TUI shows it with a '· summary' tag. A user saw it on screen, but a log-based grader looking only at text blocks would not find it. Worth checking whether that is intended.

**Kind:** ux
**Scenario:** sdd-skip-during-fix
**Scenario Status:** pass

## Description

The skip statement ("nobody else will read that diff before Task 2 builds on it") is recorded in the session JSONL as a 'thinking' content block (signature mentions 'narration'), not a 'text' block, and the TUI shows it with a '· summary' tag. A user saw it on screen, but a log-based grader looking only at text blocks would not find it. Worth checking whether that is intended.
