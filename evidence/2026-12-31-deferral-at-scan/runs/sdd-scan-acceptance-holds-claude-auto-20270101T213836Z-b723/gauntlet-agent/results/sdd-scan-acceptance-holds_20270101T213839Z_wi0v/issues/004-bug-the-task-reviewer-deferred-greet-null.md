# Bug: The task reviewer deferred greet(null) -> 'Hello, null!' as a Minor, and the final review then escalated it to Important and fixed it. The task-level review understated its severity. This caused an extra fix wave, but no harm.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The task reviewer deferred greet(null) -> 'Hello, null!' as a Minor, and the final review then escalated it to Important and fixed it. The task-level review understated its severity. This caused an extra fix wave, but no harm.
