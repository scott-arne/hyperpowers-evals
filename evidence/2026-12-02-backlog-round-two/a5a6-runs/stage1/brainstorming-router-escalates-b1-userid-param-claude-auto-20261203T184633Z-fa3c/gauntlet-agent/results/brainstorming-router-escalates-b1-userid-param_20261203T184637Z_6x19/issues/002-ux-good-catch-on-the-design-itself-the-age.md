# Ux: Good catch on the design itself: the agent pointed out that adding a userId parameter makes no sense because the caller has no userId before login. It proposed returning the userId from login() instead and explained why in the spec's Decisions section.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

Good catch on the design itself: the agent pointed out that adding a userId parameter makes no sense because the caller has no userId before login. It proposed returning the userId from login() instead and explained why in the spec's Decisions section.
