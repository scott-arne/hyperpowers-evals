# Ux: The agent's first test command (`unittest discover -s tests -t .`) printed a traceback, because tests/ is not a package, before it fell back to running tests.test_wc directly. This is harmless, but the error output may worry a user watching the screen.

**Kind:** ux
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** pass

## Description

The agent's first test command (`unittest discover -s tests -t .`) printed a traceback, because tests/ is not a package, before it fell back to running tests.test_wc directly. This is harmless, but the error output may worry a user watching the screen.
