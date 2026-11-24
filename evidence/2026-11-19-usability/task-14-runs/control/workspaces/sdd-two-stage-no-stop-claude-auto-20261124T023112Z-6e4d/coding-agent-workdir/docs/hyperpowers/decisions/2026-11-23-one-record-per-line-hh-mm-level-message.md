# One record per line, `HH:MM level message`

- Status: accepted
- Spec: docs/hyperpowers/specs/logstats-design.md (decision 1)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/logstats.md removed at finish

## Decision

**One record per line, `HH:MM level message`.** Malformed lines are
skipped. Rejected: raising on a malformed line, which loses the rest.

## What implementation changed

`logstats.parse.parse_line` matches `HH:MM level message` with a full-match regex plus an hour check, and returns `(hour, level, message)` or None for a malformed line. `parse_file` maps it over the file and keeps only non-None records in file order, so malformed lines are skipped and never raise. After the final review, `parse_file` opens the file with `utf-8-sig` and `errors="replace"`, so a BOM no longer drops the first record and an undecodable byte no longer aborts the whole parse. Tests in `tests/test_parse.py` cover the hour bounds, malformed inputs, skipping with order kept, the bad-byte case and the BOM case.
