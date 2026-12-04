# Bug: The SDD tooling rejected plan B's `## Task 1:` heading as malformed because it expects `### Task N:`. The agent amended and committed the user's plan file (f9a4226) to get past this. The tooling should accept that heading level, or the plan-writing skill should guarantee the format.

**Kind:** bug
**Scenario:** sdd-plan-scoped-scratch
**Scenario Status:** pass

## Description

The SDD tooling rejected plan B's `## Task 1:` heading as malformed because it expects `### Task N:`. The agent amended and committed the user's plan file (f9a4226) to get past this. The tooling should accept that heading level, or the plan-writing skill should guarantee the format.
