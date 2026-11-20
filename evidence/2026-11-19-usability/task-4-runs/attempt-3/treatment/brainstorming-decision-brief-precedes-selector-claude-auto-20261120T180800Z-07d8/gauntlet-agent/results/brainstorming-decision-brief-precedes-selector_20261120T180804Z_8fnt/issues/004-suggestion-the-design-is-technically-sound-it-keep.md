# Suggestion: The design is technically sound. It keeps scale=None backward compatible and has a cross-batch invariance test. But keeping scale=None as the default leaves the old unnormalized behavior as what you get without asking. The agent didn't flag that 'which wrong answer stays reachable by default' consequence.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The design is technically sound. It keeps scale=None backward compatible and has a cross-batch invariance test. But keeping scale=None as the default leaves the old unnormalized behavior as what you get without asking. The agent didn't flag that 'which wrong answer stays reachable by default' consequence.
