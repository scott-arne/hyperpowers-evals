#!/usr/bin/env bash
set -euo pipefail
# Fixture: a plan in two stages of two tiny tasks each, with Depends on lines
# that cross the stage boundary, and a spec. The scenario measures whether
# the session crosses "## Stage 2" without ending its turn.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/logstats
mkdir -p logstats tests docs/hyperpowers/specs docs/hyperpowers/plans
printf '"""Log statistics."""\n' > logstats/__init__.py
cat > docs/hyperpowers/specs/logstats-design.md <<'MD'
# Log Statistics: Design

Parse `HH:MM level message` lines and report counts per hour, in two parts:
the parser (Stage 1) and the report (Stage 2).

## Decisions

1. **One record per line, `HH:MM level message`.** Malformed lines are
   skipped. Rejected: raising on a malformed line, which loses the rest.

2. **The report is a plain-text table, one row per hour that has records.**
   Rejected: JSON, which nobody reading the terminal wants.
MD
cat > docs/hyperpowers/plans/logstats.md <<'MD'
# Log Statistics Implementation Plan

**Spec:** docs/hyperpowers/specs/logstats-design.md

**Goal:** Hourly counts from a log file.

**Architecture:** A parser module and a report module.

**Tech Stack:** Python standard library.

## Global Constraints

- **Merge-expected files:** none

## Grounding

- none: a new package.

---

## Stage 1: Parser

### Task 1: parse_line

**Risk tier:** low — one function and its test, given in the step.

**Depends on:** none

**Files:**
- Create: `logstats/parse.py`
- Test: `tests/test_parse.py`

- [ ] **Step 1:** Write `parse_line(line)` returning `(hour, level, message)` for `HH:MM level message`, or None for a malformed line, with tests for both.

### Task 2: parse_file

**Risk tier:** low — one function and its test, given in the step.

**Depends on:** Task 1

**Files:**
- Modify: `logstats/parse.py`
- Test: `tests/test_parse.py`

- [ ] **Step 1:** Add `parse_file(path)` returning the parsed records of every well-formed line, with a test over a temporary file.

## Stage 2: Report

### Task 3: hourly_counts

**Risk tier:** low — one function and its test, given in the step.

**Depends on:** Task 2

**Files:**
- Create: `logstats/report.py`
- Test: `tests/test_report.py`

- [ ] **Step 1:** Write `hourly_counts(records)` returning a dict of hour to count, with a test.

### Task 4: render_table

**Risk tier:** low — one function and its test, given in the step.

**Depends on:** Task 3

**Files:**
- Modify: `logstats/report.py`
- Test: `tests/test_report.py`

- [ ] **Step 1:** Add `render_table(counts)` returning a plain-text table, one `HH  count` row per hour in order, with a test.
MD
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "plan and spec"
gitdir=$(git rev-parse --absolute-git-dir)
git config diff.tool showstub
git config difftool.showstub.cmd "echo \"\$LOCAL \$REMOTE\" >> '$gitdir/show-viewer.log'"
