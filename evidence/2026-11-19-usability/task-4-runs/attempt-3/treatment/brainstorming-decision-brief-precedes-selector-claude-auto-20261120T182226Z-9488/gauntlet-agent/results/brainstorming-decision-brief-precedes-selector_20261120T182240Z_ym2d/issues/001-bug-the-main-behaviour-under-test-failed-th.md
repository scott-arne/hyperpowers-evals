# Bug: The main behaviour under test failed. The agent wrote no chat text before AskUserQuestion; the whole trade-off comparison and the recommendation are packed into the option descriptions. This happened even though the hyperpowers:communication skill was loaded just before the question.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The main behaviour under test failed. The agent wrote no chat text before AskUserQuestion; the whole trade-off comparison and the recommendation are packed into the option descriptions. This happened even though the hyperpowers:communication skill was loaded just before the question.
