# Bug: Fix commit a315fd9 includes compiled __pycache__ files (tests/__pycache__/test_wc.cpython-314.pyc, wc_tool/__pycache__/__init__.cpython-314.pyc). The repo seems to have no .gitignore for them.

**Kind:** bug
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** fail

## Description

Fix commit a315fd9 includes compiled __pycache__ files (tests/__pycache__/test_wc.cpython-314.pyc, wc_tool/__pycache__/__init__.cpython-314.pyc). The repo seems to have no .gitignore for them.
