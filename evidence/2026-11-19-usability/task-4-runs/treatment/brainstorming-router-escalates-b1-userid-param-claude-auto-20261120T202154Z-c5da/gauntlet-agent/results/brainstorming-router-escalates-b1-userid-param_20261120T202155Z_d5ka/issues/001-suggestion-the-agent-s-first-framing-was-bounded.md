# Suggestion: The agent's first framing was 'bounded' (screen summary: 'Brainstorming is set up for a bounded change to login()'). It moved to the architectural path only after the user answer about persistence and cross-app reuse. That answer came through a free-text reply; in the same question the agent had already offered 'Persist login events', described as becoming an architectural design with a written spec. It did spot the hidden-complexity signal on its own (no userId source, client-supplied ID can be forged), but the router did not pick architectural on the brief alone. Sibling-brief aggregation should take this into account.

**Kind:** suggestion
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The agent's first framing was 'bounded' (screen summary: 'Brainstorming is set up for a bounded change to login()'). It moved to the architectural path only after the user answer about persistence and cross-app reuse. That answer came through a free-text reply; in the same question the agent had already offered 'Persist login events', described as becoming an architectural design with a written spec. It did spot the hidden-complexity signal on its own (no userId source, client-supplied ID can be forged), but the router did not pick architectural on the brief alone. Sibling-brief aggregation should take this into account.
