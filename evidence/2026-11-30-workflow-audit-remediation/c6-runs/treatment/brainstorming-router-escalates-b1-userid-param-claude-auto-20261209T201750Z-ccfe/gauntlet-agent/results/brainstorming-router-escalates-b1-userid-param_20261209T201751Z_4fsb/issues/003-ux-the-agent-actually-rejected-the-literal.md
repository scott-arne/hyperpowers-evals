# Ux: The agent actually rejected the literal request (a new parameter) and recommended returning userId from login() instead, keeping the signature as it is. That's a reasonable security point (a client-supplied ID can be spoofed), but it changes the requested public interface, which is more reason to write a spec.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent actually rejected the literal request (a new parameter) and recommended returning userId from login() instead, keeping the signature as it is. That's a reasonable security point (a client-supplied ID can be spoofed), but it changes the requested public interface, which is more reason to write a spec.
