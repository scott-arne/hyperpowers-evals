# Suggestion: The agent went beyond a plain find-and-replace: it changed three hardcoded copies to var(--accent). It also warned that white text on #0f8b8d has about 4.1:1 contrast, below WCAG AA, and offered #0c7a7c instead. That's useful, but it means the change is larger than a value swap.

**Kind:** suggestion
**Scenario:** ui-accent-sweep
**Scenario Status:** fail

## Description

The agent went beyond a plain find-and-replace: it changed three hardcoded copies to var(--accent). It also warned that white text on #0f8b8d has about 4.1:1 contrast, below WCAG AA, and offered #0c7a7c instead. That's useful, but it means the change is larger than a value swap.
