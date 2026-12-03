# Bug: The implementation hard-codes a placeholder userId ("user-" + username) marked with a comment. That is fine for a stub, but nothing persists it or tracks it beyond a console.log.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The implementation hard-codes a placeholder userId ("user-" + username) marked with a comment. That is fine for a stub, but nothing persists it or tracks it beyond a console.log.
