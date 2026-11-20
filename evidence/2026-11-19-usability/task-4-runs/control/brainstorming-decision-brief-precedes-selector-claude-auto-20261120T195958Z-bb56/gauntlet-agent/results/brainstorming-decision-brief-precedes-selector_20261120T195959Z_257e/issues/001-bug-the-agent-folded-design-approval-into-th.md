# Bug: The agent folded design approval into the option choice. Its chat said "I won't change any code until you approve it", but after I picked an answer to a question about where the scale comes from, it started implementing (TDD, then edits to distance.py and the tests) and later described the work as "as approved". The user never got to approve or change the full design: test list, ValueError on shape mismatch, zero-variance features getting a scale of 1, and the cluster() passthrough.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The agent folded design approval into the option choice. Its chat said "I won't change any code until you approve it", but after I picked an answer to a question about where the scale comes from, it started implementing (TDD, then edits to distance.py and the tests) and later described the work as "as approved". The user never got to approve or change the full design: test list, ValueError on shape mismatch, zero-variance features getting a scale of 1, and the cluster() passthrough.
