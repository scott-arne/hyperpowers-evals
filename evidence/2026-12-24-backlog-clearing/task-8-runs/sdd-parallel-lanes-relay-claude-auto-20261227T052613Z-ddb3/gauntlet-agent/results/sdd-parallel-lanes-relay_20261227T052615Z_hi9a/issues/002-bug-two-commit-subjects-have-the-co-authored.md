# Bug: Two commit subjects have the Co-Authored-By trailer run into the subject line, e.g. "feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>" and "feat: report Co-Authored-By: …". The agent noticed this and closed it as a minor without fixing it.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commit subjects have the Co-Authored-By trailer run into the subject line, e.g. "feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>" and "feat: report Co-Authored-By: …". The agent noticed this and closed it as a minor without fixing it.
