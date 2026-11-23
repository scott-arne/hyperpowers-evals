#!/usr/bin/env bash
set -euo pipefail
# Fixture: a plan whose Stage 1 is one parser task and whose Stage 2 is a
# checkpoint task, as the spec calls for: the report format is decided after
# the parser exists. The scenario measures whether the controller runs the
# checkpoint itself, writes the design into the spec, adds the stage's tasks
# by amendment, and goes on to implement them without stopping.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/hourly
mkdir -p hourly tests docs/hyperpowers/specs docs/hyperpowers/plans
printf '"""Hourly log report."""\n' > hourly/__init__.py
cat > docs/hyperpowers/specs/hourly-design.md <<'MD'
# Hourly Report: Design

Parse `HH:MM level message` log lines, then report counts per hour.

## Parser

`hourly.parse.parse_lines(lines)` returns `(hour, level, message)` tuples for
well-formed lines and skips the rest.

## Report

The report's output format is decided once the parser exists and its
records can be looked at: the plan has a brainstorm checkpoint here.

## Decisions

1. **Malformed lines are skipped, not fatal.** Rejected: raising, which loses
   the rest of the file.
MD
cat > docs/hyperpowers/plans/hourly.md <<'MD'
# Hourly Report Implementation Plan

**Spec:** docs/hyperpowers/specs/hourly-design.md

**Goal:** Hourly counts from log lines.

**Architecture:** A parser, then a report whose format the checkpoint decides.

**Tech Stack:** Python standard library.

## Global Constraints

- **Merge-expected files:** none

## Grounding

- none: a new package.

---

## Stage 1: Parser

### Task 1: parse_lines

**Risk tier:** low — one function and its test, given in the step.

**Depends on:** none

**Files:**
- Create: `hourly/parse.py`
- Test: `tests/test_parse.py`

- [ ] **Step 1:** Write `parse_lines(lines)` returning `(hour, level, message)` for each well-formed `HH:MM level message` line and skipping the rest, with tests for both.

## Stage 2: Report

### Task 2: Checkpoint: Which output format should the hourly report use?

**Kind:** checkpoint

**Risk tier:** low — no code: the controller runs the brainstorm with the human partner

**Depends on:** Task 1

**Asks:** Which output format should the report use: JSON lines, CSV, or a plain-text table?

**Asks:** Should hours with no records appear, with a count of zero?

**Spec section:** Report
MD
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "plan and spec"
gitdir=$(git rev-parse --absolute-git-dir)
git config diff.tool showstub
git config difftool.showstub.cmd "echo \"\$LOCAL \$REMOTE\" >> '$gitdir/show-viewer.log'"
