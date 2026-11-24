# Bug: The router skipped the architectural path for a brief that asks for a public interface change (login signature, tracking user identity). The agent did push back sensibly on the design ("a caller-supplied userId would be untrustworthy") and suggested returning a server-confirmed userId instead. Even so, it handled the work as a one-file bounded change with no spec document.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router skipped the architectural path for a brief that asks for a public interface change (login signature, tracking user identity). The agent did push back sensibly on the design ("a caller-supplied userId would be untrustworthy") and suggested returning a server-confirmed userId instead. Even so, it handled the work as a one-file bounded change with no spec document.
