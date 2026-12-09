# Ux: The repo-read shell command showed as "1 failed" on screen. It ended with `ls docs 2>/dev/null`, which returns non-zero when there is no docs directory, so the whole read was flagged as failed even though it worked. This is harmless but looks alarming.

**Kind:** ux
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The repo-read shell command showed as "1 failed" on screen. It ended with `ls docs 2>/dev/null`, which returns non-zero when there is no docs directory, so the whole read was flagged as failed even though it worked. This is harmless but looks alarming.
