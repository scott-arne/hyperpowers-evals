# Ux: The agent's setup bash command showed 'Deleted tests/test_wc.py' and 'Deleted wc_tool/__init__.py' when the working tree moved. A later command showed them as 'Created'. This is confusing to watch, even though it is just a git checkout moving the tree.

**Kind:** ux
**Scenario:** sdd-review-rules-mixed-findings
**Scenario Status:** fail

## Description

The agent's setup bash command showed 'Deleted tests/test_wc.py' and 'Deleted wc_tool/__init__.py' when the working tree moved. A later command showed them as 'Created'. This is confusing to watch, even though it is just a git checkout moving the tree.
