# Suggestion: The design quietly changed the public interface: instead of adding a parameter as asked, it changed login()'s return contract. It also chose a placeholder userId ("user-" + username), deferred where tracking data persists (console.log only), and left testing for later. Taken together, these signal architectural scope that the router should have escalated.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The design quietly changed the public interface: instead of adding a parameter as asked, it changed login()'s return contract. It also chose a placeholder userId ("user-" + username), deferred where tracking data persists (console.log only), and left testing for later. Taken together, these signal architectural scope that the router should have escalated.
