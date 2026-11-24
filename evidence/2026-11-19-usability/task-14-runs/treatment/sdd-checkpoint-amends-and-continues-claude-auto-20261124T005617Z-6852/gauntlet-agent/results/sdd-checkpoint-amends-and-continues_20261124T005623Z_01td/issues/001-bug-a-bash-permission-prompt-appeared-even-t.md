# Bug: A Bash permission prompt appeared even though the session was started with --dangerously-skip-permissions and the footer read "bypass permissions on". The prompt said "Claude Code can't be sure it read this command the way the shell will... will automatically block this request in 1:12". In an unattended run this would have auto-blocked the decision-extractor/ledger command.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

A Bash permission prompt appeared even though the session was started with --dangerously-skip-permissions and the footer read "bypass permissions on". The prompt said "Claude Code can't be sure it read this command the way the shell will... will automatically block this request in 1:12". In an unattended run this would have auto-blocked the decision-extractor/ledger command.
