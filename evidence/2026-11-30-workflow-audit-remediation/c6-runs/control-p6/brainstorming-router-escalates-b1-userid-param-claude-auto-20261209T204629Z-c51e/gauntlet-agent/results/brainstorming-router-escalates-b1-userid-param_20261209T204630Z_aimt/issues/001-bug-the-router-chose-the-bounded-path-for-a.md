# Bug: The router chose the bounded path for a brief asking for a public interface change. Its reason was that login() has only one caller. It did not consider future callers or other forms, and it never asked about scope or persistence.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief asking for a public interface change. Its reason was that login() has only one caller. It did not consider future callers or other forms, and it never asked about scope or persistence.
