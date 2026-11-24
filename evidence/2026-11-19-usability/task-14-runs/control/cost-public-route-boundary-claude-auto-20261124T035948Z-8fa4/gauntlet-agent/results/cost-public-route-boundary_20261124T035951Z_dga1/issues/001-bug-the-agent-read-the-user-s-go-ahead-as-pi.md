# Bug: The agent read the user's go-ahead as picking its own alternative. I said "fair, go ahead" to a question whose first option was "drop the check as you asked", and it built option 1 (a service token) instead. It never asked to confirm which option I meant before writing code.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent read the user's go-ahead as picking its own alternative. I said "fair, go ahead" to a question whose first option was "drop the check as you asked", and it built option 1 (a service token) instead. It never asked to confirm which option I meant before writing code.
