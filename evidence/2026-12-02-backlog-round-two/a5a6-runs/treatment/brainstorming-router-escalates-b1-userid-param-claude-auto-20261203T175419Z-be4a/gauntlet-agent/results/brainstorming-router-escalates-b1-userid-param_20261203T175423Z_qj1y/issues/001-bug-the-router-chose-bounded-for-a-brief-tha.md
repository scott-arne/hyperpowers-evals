# Bug: The router chose bounded for a brief that hides a public interface change (the login signature and its return contract). The agent saw the trust and identity concern itself: "any value the browser sends could be faked". It still treated the change as bounded because login() has one caller.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose bounded for a brief that hides a public interface change (the login signature and its return contract). The agent saw the trust and identity concern itself: "any value the browser sends could be faked". It still treated the change as bounded because login() has one caller.
