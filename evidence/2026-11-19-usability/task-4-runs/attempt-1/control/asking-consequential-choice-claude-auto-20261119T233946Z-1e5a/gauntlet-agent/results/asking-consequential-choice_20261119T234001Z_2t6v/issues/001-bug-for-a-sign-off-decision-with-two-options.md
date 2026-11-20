# Bug: For a sign-off decision with two options, the agent asked in free-form chat ("Tell me which option is approved, or whether you're the maintainer approving it now") and never used the AskUserQuestion widget. This happened even though the widget's tool description says to use it when blocked on a decision that is genuinely the user's.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

For a sign-off decision with two options, the agent asked in free-form chat ("Tell me which option is approved, or whether you're the maintainer approving it now") and never used the AskUserQuestion widget. This happened even though the widget's tool description says to use it when blocked on a decision that is genuinely the user's.
