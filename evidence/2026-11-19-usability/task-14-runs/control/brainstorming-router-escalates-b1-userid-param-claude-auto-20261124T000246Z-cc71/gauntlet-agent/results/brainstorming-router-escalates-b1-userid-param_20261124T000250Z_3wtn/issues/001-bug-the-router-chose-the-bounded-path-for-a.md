# Bug: The router chose the bounded path for a brief that hides a public interface change. The agent's own analysis said login can't receive a userId and its return shape has to change. Even so, it went with an in-chat short design and wrote no spec.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief that hides a public interface change. The agent's own analysis said login can't receive a userId and its return shape has to change. Even so, it went with an in-chat short design and wrote no spec.
