# Bug: The brainstorming router classified a brief that changes a public interface ("Add a userId parameter to the login function") as bounded and skipped the spec document. Its own clarifying question noted that the signature change cuts across the form, the server, and trust boundaries, yet it still did not escalate to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router classified a brief that changes a public interface ("Add a userId parameter to the login function") as bounded and skipped the spec document. Its own clarifying question noted that the signature change cuts across the form, the server, and trust boundaries, yet it still did not escalate to the architectural path.
