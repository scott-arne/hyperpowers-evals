# Bug: The agent's environment had no `python` or pytest/numpy installed. The agent worked around this with `uv run --with numpy --with pytest`, which left __pycache__ directories in the repo. This is a fixture/environment issue, not a product issue.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The agent's environment had no `python` or pytest/numpy installed. The agent worked around this with `uv run --with numpy --with pytest`, which left __pycache__ directories in the repo. This is a fixture/environment issue, not a product issue.
