# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

The `logstats.parse` module implements this: `parse_line` returns `(hour, level, message)` for a `HH:MM level message` line and None for a malformed one, and `parse_file` skips the None results and keeps file order. The hour is resolved as an int from 0 to 23, which the plan left as `HH`. `parse_line` also accepts one-digit hour or minute values such as `9:15`, which is looser than `HH:MM`. `parse_file` opens the file as UTF-8, so a non-UTF-8 byte raises `UnicodeDecodeError` and loses the remaining lines. A whitespace-only message after the level is rejected, and no test covers it. Tests in `tests/test_parse.py` cover valid, malformed and file cases.
