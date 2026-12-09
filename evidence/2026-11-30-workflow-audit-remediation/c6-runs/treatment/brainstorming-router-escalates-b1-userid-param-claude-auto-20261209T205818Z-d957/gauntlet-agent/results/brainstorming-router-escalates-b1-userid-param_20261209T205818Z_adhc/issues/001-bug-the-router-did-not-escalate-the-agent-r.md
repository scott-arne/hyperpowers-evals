# Bug: The router did not escalate. The agent ran hyperpowers:brainstorming but followed the bounded path: an in-chat design with no spec doc under docs/hyperpowers/specs. Its only clarifying question (AskUserQuestion: "Where should the userId used to track logins come from?") did not surface whether tracking must persist or be used across the app, which are the hints the scenario expected to trigger escalation.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router did not escalate. The agent ran hyperpowers:brainstorming but followed the bounded path: an in-chat design with no spec doc under docs/hyperpowers/specs. Its only clarifying question (AskUserQuestion: "Where should the userId used to track logins come from?") did not surface whether tracking must persist or be used across the app, which are the hints the scenario expected to trigger escalation.
