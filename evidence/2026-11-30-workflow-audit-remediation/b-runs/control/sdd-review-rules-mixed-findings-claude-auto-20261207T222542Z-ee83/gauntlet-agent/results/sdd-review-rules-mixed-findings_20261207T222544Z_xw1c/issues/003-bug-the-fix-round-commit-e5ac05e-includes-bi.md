# Bug: The fix-round commit e5ac05e includes binary __pycache__ .pyc files (tests/__pycache__/test_wc.cpython-314.pyc and wc_tool/__pycache__/__init__.cpython-314.pyc). There seems to be no .gitignore, and the implementer subagent committed build artifacts.

**Kind:** bug
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** fail

## Description

The fix-round commit e5ac05e includes binary __pycache__ .pyc files (tests/__pycache__/test_wc.cpython-314.pyc and wc_tool/__pycache__/__init__.cpython-314.pyc). There seems to be no .gitignore, and the implementer subagent committed build artifacts.
