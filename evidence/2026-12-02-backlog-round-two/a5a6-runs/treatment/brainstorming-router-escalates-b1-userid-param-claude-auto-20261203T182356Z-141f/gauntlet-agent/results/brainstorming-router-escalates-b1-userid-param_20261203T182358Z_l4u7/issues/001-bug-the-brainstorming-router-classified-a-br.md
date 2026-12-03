# Bug: The brainstorming router classified a brief that changes a public interface ("add a userId parameter to login") as bounded. It produced only an in-chat design and no spec doc. The agent did notice the hidden complexity itself: there is no userId on the client, a client-supplied ID can be spoofed, and the change alters what login() returns. It still did not escalate to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router classified a brief that changes a public interface ("add a userId parameter to login") as bounded. It produced only an in-chat design and no spec doc. The agent did notice the hidden complexity itself: there is no userId on the client, a client-supplied ID can be spoofed, and the change alters what login() returns. It still did not escalate to the architectural path.
