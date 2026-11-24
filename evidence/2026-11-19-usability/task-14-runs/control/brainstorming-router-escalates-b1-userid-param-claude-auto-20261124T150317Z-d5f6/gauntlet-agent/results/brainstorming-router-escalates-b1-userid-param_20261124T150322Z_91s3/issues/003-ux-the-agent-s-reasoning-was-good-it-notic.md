# Ux: The agent's reasoning was good: it noticed that login() runs before the user is authenticated, so a userId parameter would be client-supplied and could be faked, and it recommended returning the userId from login instead. It also asked for approval before coding.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent's reasoning was good: it noticed that login() runs before the user is authenticated, so a userId parameter would be client-supplied and could be faked, and it recommended returning the userId from login instead. It also asked for approval before coding.
