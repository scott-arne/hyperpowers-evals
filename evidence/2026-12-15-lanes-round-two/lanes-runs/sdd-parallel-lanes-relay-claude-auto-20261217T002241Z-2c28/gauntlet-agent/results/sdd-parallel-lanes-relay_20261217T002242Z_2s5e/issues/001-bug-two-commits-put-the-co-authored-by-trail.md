# Bug: Two commits put the Co-Authored-By trailer in the subject line instead of as a separate trailer: `35903c9 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>` and `5a3a91c feat: report Co-Authored-By: ...`. `git log --oneline` shows it inline. It also names Haiku 4.5, although the run used Opus 5.5 and Sonnet 5.5.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commits put the Co-Authored-By trailer in the subject line instead of as a separate trailer: `35903c9 feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>` and `5a3a91c feat: report Co-Authored-By: ...`. `git log --oneline` shows it inline. It also names Haiku 4.5, although the run used Opus 5.5 and Sonnet 5.5.
