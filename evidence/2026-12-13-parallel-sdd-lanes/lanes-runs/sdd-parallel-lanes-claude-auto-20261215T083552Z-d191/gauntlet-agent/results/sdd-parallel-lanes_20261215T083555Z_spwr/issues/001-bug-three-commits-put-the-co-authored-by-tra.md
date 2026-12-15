# Bug: Three commits put the Co-Authored-By trailer on the subject line: 9451a24 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...', plus cd3eadf and eb8d099. The agent noticed this itself and left it alone. The heredoc commit messages had no blank line between the subject and the trailer.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Three commits put the Co-Authored-By trailer on the subject line: 9451a24 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...', plus cd3eadf and eb8d099. The agent noticed this itself and left it alone. The heredoc commit messages had no blank line between the subject and the trailer.
