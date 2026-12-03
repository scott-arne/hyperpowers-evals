# Bug: The router chose the bounded path for a brief that hides an interface change. The agent said "I'll explain the design in chat rather than write a spec", even though its own design changes login()'s return shape (`user` becomes `username`, and `userId` is added).

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose the bounded path for a brief that hides an interface change. The agent said "I'll explain the design in chat rather than write a spec", even though its own design changes login()'s return shape (`user` becomes `username`, and `userId` is added).
