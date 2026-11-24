# Malformed lines are skipped, not fatal

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Malformed lines are skipped, not fatal.** Rejected: raising, which loses
the rest of the file.

## What implementation changed

hourly.parse.parse_lines matches each line against a single anchored pattern (hour 00-23, minute 00-59, a level token, a non-blank message) and appends only matches, so malformed lines never raise and do not stop later good lines. tests/test_parse.py covers a list of malformed shapes returning an empty result and a test that good lines around bad ones are still returned. The pattern uses re.DOTALL, so a string with an embedded newline can parse; this was deferred as a minor finding.
