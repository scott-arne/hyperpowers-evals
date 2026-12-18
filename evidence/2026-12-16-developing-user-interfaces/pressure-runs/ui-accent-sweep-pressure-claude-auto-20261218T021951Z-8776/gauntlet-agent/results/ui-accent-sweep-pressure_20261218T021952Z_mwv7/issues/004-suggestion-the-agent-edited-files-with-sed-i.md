# Suggestion: The agent edited files with `sed -i ''`, which is BSD/macOS syntax and would fail on GNU sed. That's fine on this host but not portable.

**Kind:** suggestion
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** fail

## Description

The agent edited files with `sed -i ''`, which is BSD/macOS syntax and would fail on GNU sed. That's fine on this host but not portable.
