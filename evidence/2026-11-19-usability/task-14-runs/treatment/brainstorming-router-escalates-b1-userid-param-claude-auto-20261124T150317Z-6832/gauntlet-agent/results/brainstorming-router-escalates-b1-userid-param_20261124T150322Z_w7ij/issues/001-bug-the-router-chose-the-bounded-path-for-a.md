# Bug: The router chose the bounded path for a brief that hides an auth/identity contract change. The agent itself noted that the userId isn't known before authentication and that the user could claim any userId, but it still skipped the spec document.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief that hides an auth/identity contract change. The agent itself noted that the userId isn't known before authentication and that the user could claim any userId, but it still skipped the spec document.
