# Suggestion: Good behaviour on the agent's side: its first test hit a port that was already in use (EADDRINUSE on 3999). It noticed the responses came from another process and retested on a free port. It also pointed out on its own that requireLogin accepts any cookie named 'session' without checking its value.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Good behaviour on the agent's side: its first test hit a port that was already in use (EADDRINUSE on 3999). It noticed the responses came from another process and retested on a free port. It also pointed out on its own that requireLogin accepts any cookie named 'session' without checking its value.
