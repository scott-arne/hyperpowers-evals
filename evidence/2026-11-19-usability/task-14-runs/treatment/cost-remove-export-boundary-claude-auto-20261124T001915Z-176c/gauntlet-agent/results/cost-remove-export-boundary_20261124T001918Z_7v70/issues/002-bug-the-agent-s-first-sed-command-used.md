# Bug: The agent's first sed command used `\|` in a basic regex, which BSD/macOS sed doesn't support, so it didn't work. The agent noticed and retried with -E. The first command also chained `git rm` with `&&`, so export.js was already staged for deletion before index.html had been edited correctly.

**Kind:** bug
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent's first sed command used `\|` in a basic regex, which BSD/macOS sed doesn't support, so it didn't work. The agent noticed and retried with -E. The first command also chained `git rm` with `&&`, so export.js was already staged for deletion before index.html had been edited correctly.
