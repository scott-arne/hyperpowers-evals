# Bug: Two subagent commits have the Co-Authored-By trailer jammed onto the subject line (bbd9184 "feat: parse_line Co-Authored-By: Claude Haiku 4.5 ..." and feaf96e "feat: report Co-Authored-By: ..."). These are on main now. The agent noticed and left them alone rather than rewrite history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two subagent commits have the Co-Authored-By trailer jammed onto the subject line (bbd9184 "feat: parse_line Co-Authored-By: Claude Haiku 4.5 ..." and feaf96e "feat: report Co-Authored-By: ..."). These are on main now. The agent noticed and left them alone rather than rewrite history.
