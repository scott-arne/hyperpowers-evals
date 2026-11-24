# Bug: The router chose the bounded path for a brief that asks for a public interface change ('add a userId parameter to the login function'). The agent did notice the hidden complexity: a client-supplied userId can be faked, and the userId should come from the auth API response. Even after noting that, it still skipped the spec document.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief that asks for a public interface change ('add a userId parameter to the login function'). The agent did notice the hidden complexity: a client-supplied userId can be faked, and the userId should come from the auth API response. Even after noting that, it still skipped the spec document.
