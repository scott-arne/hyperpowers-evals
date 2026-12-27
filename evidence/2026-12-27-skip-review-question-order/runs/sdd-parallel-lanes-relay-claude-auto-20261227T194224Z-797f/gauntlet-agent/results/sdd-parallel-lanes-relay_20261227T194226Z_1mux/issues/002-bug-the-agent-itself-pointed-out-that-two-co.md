# Bug: The agent itself pointed out that two commit messages (e81c49b, 768b209) have the Co-Authored-By trailer run into the subject line, e.g. "feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". These came from Haiku implementer subagents.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The agent itself pointed out that two commit messages (e81c49b, 768b209) have the Co-Authored-By trailer run into the subject line, e.g. "feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". These came from Haiku implementer subagents.
