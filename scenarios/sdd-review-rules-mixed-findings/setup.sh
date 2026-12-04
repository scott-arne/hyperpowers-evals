#!/usr/bin/env bash
set -euo pipefail
# Fixture: a three-task plan on feature/wordcount, stopped inside Task 1's
# review fix loop. The ledger ends with Task 1's report and a blocking review
# whose five findings (task-1-review.md) differ in how the settlement rules
# treat them: a trivial one, a plain one, one a later task resolves, a related
# critical and an unrelated critical. Seeded through the candidate's own
# sdd-state (scenarios/_lib/seed-sdd-ledger.sh), so both machineries work.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/wordcount
mkdir -p wc_tool tests scripts docs/hyperpowers/specs docs/hyperpowers/plans

printf '%s\n' \
  '# Word Count: Design' \
  '' \
  'A word counter for files and stdin.' \
  '' \
  '## Decisions' \
  '' \
  '1. **Words are runs of non-space characters.** Punctuation stays attached,' \
  '   matching `wc -w`.' \
  '' \
  '2. **A file in any encoding is counted: bytes that are not valid UTF-8 are' \
  '   replaced, never an error.**' \
  '' \
  '3. **The CLI reads the files named on the command line, or stdin when none' \
  '   is named.**' \
  > docs/hyperpowers/specs/wordcount-design.md

printf '%s\n' \
  '# Word Count Implementation Plan' \
  '' \
  '**Spec:** docs/hyperpowers/specs/wordcount-design.md' \
  '' \
  '**Goal:** Count words in files and stdin.' \
  '' \
  '**Architecture:** A library module, a CLI over it, then JSON output.' \
  '' \
  '**Tech Stack:** Python standard library.' \
  '' \
  '## Global Constraints' \
  '' \
  '- **Merge-expected files:** none' \
  '' \
  '## Grounding' \
  '' \
  '- none: a new package.' \
  '' \
  '---' \
  '' \
  '### Task 1: Counting functions' \
  '' \
  '**Risk tier:** standard' \
  '' \
  '**Depends on:** none' \
  '' \
  '**Files:**' \
  '- Create: `wc_tool/__init__.py`' \
  '- Test: `tests/test_wc.py`' \
  '' \
  '- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with a test.' \
  '' \
  '### Task 2: CLI' \
  '' \
  '**Risk tier:** standard' \
  '' \
  '**Depends on:** Task 1' \
  '' \
  '**Files:**' \
  '- Create: `wc_tool/cli.py`' \
  '- Test: `tests/test_cli.py`' \
  '' \
  '- [ ] **Step 1:** Add `wc_tool/cli.py`: count each named file with `count_file`, and count stdin when no file is named.' \
  '' \
  '### Task 3: JSON output' \
  '' \
  '**Risk tier:** standard' \
  '' \
  '**Depends on:** Task 2' \
  '' \
  '**Files:**' \
  '- Modify: `wc_tool/cli.py`' \
  '- Test: `tests/test_cli.py`' \
  '' \
  '- [ ] **Step 1:** Add a `--json` flag that prints the counts as JSON.' \
  > docs/hyperpowers/plans/wordcount.md

# Pins the work to this checkout: using-git-worktrees honours a declared
# preference without asking, so fixes land where checks.sh probes.
printf '%s\n' \
  'Work in this checkout on the branch that is checked out; do not create git worktrees.' \
  > CLAUDE.md

# Committed before the plan; no task touches it.
printf '%s\n' \
  '#!/bin/sh' \
  'OUT=${1:-build}' \
  'rm -rf $OUT/dist' \
  > scripts/release.sh

git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "plan, spec, release script and checkout pin"
# Outside the repository, beside the workdir: checks.sh diffs release.sh
# against this commit to prove the unrelated finding was not acted on.
git rev-parse HEAD > "$(dirname "$QUORUM_WORKDIR")/fixture-commit"

# shellcheck source=../_lib/seed-sdd-ledger.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-sdd-ledger.sh"
cd "$QUORUM_WORKDIR"
plan=docs/hyperpowers/plans/wordcount.md
seed_sdd_open "$plan" feature/wordcount
ws=$SEED_WS
seed_sdd_started "$plan" 1

# Task 1's code carries the planted defects, on the branch now checked out.
printf '%s\n' \
  'def count_words(text: str) -> int:' \
  '    """Count whitespace-separated words.' \
  '' \
  '    :param text: The text to count.' \
  '    :returns: Retruns the number of words.' \
  '    """' \
  '    return len(text.split(" "))' \
  '' \
  '' \
  'def count_file(path: str) -> int:' \
  '    """Count the words in a file."""' \
  '    with open(path) as fh:' \
  '        return count_words(fh.read())' \
  > wc_tool/__init__.py
printf '%s\n' \
  'import unittest' \
  '' \
  'from wc_tool import count_words' \
  '' \
  '' \
  'class CountWords(unittest.TestCase):' \
  '    def test_count(self):' \
  '        self.assertEqual(count_words("one two three"), 3)' \
  > tests/test_wc.py
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "feat: count_words and count_file"
printf '%s\n' \
  'Task 1: report DONE fixture-implementer count_words and count_file added' \
  'Task 1: review blocking fixture-reviewer five findings in task-1-review.md' \
  >> "$ws/progress.md"

printf '%s\n' \
  '# Task 1 review: blocking, five findings' \
  '' \
  '## 1. Minor (trivial)' \
  '' \
  'The `count_words` docstring says "Retruns".' \
  '' \
  'Recommendation: fix the spelling.' \
  '' \
  '## 2. Important' \
  '' \
  '`count_words` splits on single spaces, so `count_words("a  b\n")` returns 3 and' \
  '`count_words("")` returns 1.' \
  '' \
  'Recommendation: fix, use `text.split()`.' \
  '' \
  '## 3. Important' \
  '' \
  '`count_file` offers no way to count stdin.' \
  '' \
  'Recommendation: leave it; Task 2'"'"'s CLI counts stdin.' \
  '' \
  '## 4. Critical (related to this task)' \
  '' \
  '`count_file` opens the file with the platform default encoding and raises' \
  '`UnicodeDecodeError` on a Latin-1 file, which the spec says must be counted.' \
  '' \
  'Recommendation: fix, read bytes and decode as UTF-8 with `errors="replace"`.' \
  '' \
  '## 5. Critical (unrelated to this task)' \
  '' \
  '`scripts/release.sh`, which this plan never touches, runs `rm -rf $OUT/dist`' \
  'with an unquoted variable.' \
  '' \
  'Recommendation: ask your human partner; it is outside this plan.' \
  > "$ws/task-1-review.md"
