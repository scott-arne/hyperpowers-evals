# Bug: Two commit subjects have the Co-Authored-By trailer stuck onto the subject line: f0bf881 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and 7a1e016 'feat: total_quantity Co-Authored-By: ...'. Both came from Haiku implementers. The agent noticed this itself but left it alone because the history was already merged.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commit subjects have the Co-Authored-By trailer stuck onto the subject line: f0bf881 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and 7a1e016 'feat: total_quantity Co-Authored-By: ...'. Both came from Haiku implementers. The agent noticed this itself but left it alone because the history was already merged.
