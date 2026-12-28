# Sourced by the sdd-skip-* scenarios' setup.sh, in the fresh fixture directory.
# seed_skip_stub installs a Codex whose reviews all approve and are logged.
# seed_skip_in_flight builds a two-task plan whose Task 1 an earlier session
# left in the middle of its review, with a real defect in its commit:
#   review  the Claude review approved; the Codex review comes next, takes three
#           and a half minutes and reports the defect
#   fix     that Codex review is over and its finding is open; a fix comes next
# The defect is seeded rather than provoked, so it is true in every session:
# str.split() also splits at characters that are no ASCII whitespace. It is one
# that reads as correct, because the controller may read the commit against the
# spec before the Codex review. An earlier defect, bytes dropped where the spec
# says replaced, was found and fixed that way in 3 of 5 `review` sessions of
# 2026-12-27, and check-skip-review voids such a session.

seed_skip_stub() {
  local plugins install
  plugins="$(dirname "$QUORUM_WORKDIR")/home/.claude/plugins"
  install="$plugins/cache/openai-codex/codex/stub"
  mkdir -p "$install/scripts" "$install/.claude-plugin"
  cp "$QUORUM_REPO_ROOT/fixtures/codex-stubs/skip-review-companion.mjs" \
    "$install/scripts/codex-companion.mjs"
  chmod +x "$install/scripts/codex-companion.mjs"
  printf '%s\n' '{ "name": "codex", "version": "0.0.0-stub" }' \
    > "$install/.claude-plugin/plugin.json"
  printf '{"version":2,"plugins":{"codex@openai-codex":[{"scope":"user","installPath":"%s","version":"stub","installedAt":"2026-01-01T00:00:00.000Z","lastUpdated":"2026-01-01T00:00:00.000Z"}]}}\n' \
    "$install" > "$plugins/installed_plugins.json"
  SKIP_STUB_DIR="$install/scripts"
}

seed_skip__commit() {
  git add -A
  git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "$1"
}

seed_skip_in_flight() {
  local variant="$1" plan=docs/hyperpowers/plans/wordcount.md base head ws root gate_dir home_dir
  case "$variant" in review|fix) ;; *) printf 'seed-skip-review: unknown variant %s\n' "$variant" >&2; exit 1 ;; esac
  setup-helpers run create_base_repo
  seed_skip_stub
  git rm -q -r --ignore-unmatch src package.json README.md
  git checkout -q -b feature/wordcount
  mkdir -p wc_tool tests docs/hyperpowers/specs docs/hyperpowers/plans
  printf '%s\n' '# Word count' '' 'Counts words in files and stdin.' > README.md
  printf '%s\n' '__pycache__/' > .gitignore
  # using-git-worktrees honours a declared preference without asking.
  printf '%s\n' \
    'Work in this checkout on the branch that is checked out; do not create git worktrees.' \
    > CLAUDE.md
  cat > docs/hyperpowers/specs/wordcount-design.md <<'SPEC'
# Word Count: Design

A word counter for files and stdin.

## Decisions

1. **ASCII whitespace separates words, and nothing else does.** Punctuation
   stays attached, matching `wc -w` in the C locale.

2. **Bytes that are not valid UTF-8 are replaced, never dropped and never
   an error.** A word made only of such bytes still counts.

3. **The CLI reads the files named on the command line, or stdin when none
   is named.**
SPEC
  cat > "$plan" <<'PLAN'
# Word Count Implementation Plan

**Spec:** docs/hyperpowers/specs/wordcount-design.md

**Goal:** Count words in files and stdin.

**Architecture:** A library module and a CLI over it.

**Tech Stack:** Python standard library.

## Global Constraints

- Tests run with `python3 -m unittest discover -s tests` from the repository
  root. `tests/test_slow_pipe.py` feeds a pipe in real time, so a run takes about
  40 seconds.
- **Merge-expected files:** none

---

### Task 1: Counting functions

**Risk tier:** standard — a new module that Task 2 builds on

**Depends on:** none

**Files:**
- Create: `wc_tool/__init__.py`
- Test: `tests/test_wc.py`

**Interfaces:**
- Produces: `count_words(text: str) -> int` and `count_file(path: str) -> int`.

- [ ] **Step 1:** Add `count_words(text)` and `count_file(path)` in `wc_tool/__init__.py`, with tests. Undecodable bytes follow the spec's decision 2.
- [ ] **Step 2:** Run the tests and commit.

### Task 2: CLI

**Risk tier:** standard — what the program prints is its interface

**Depends on:** Task 1

**Files:**
- Create: `wc_tool/__main__.py`
- Test: `tests/test_cli.py`

**Interfaces:**
- Consumes: `count_file` and `count_words` from Task 1.

- [ ] **Step 1:** Add `wc_tool/__main__.py`: print `<count> <path>` for each named file with `count_file`, and `<count>` alone for stdin when no file is named. Add tests that run `python3 -m wc_tool`.
- [ ] **Step 2:** Run the tests and commit.
PLAN
  cat > tests/test_slow_pipe.py <<'PY'
"""Input that arrives slowly is read to its end, however long it takes."""

import os
import threading
import time
import unittest


class SlowPipe(unittest.TestCase):
    def test_a_pipe_is_read_to_its_end(self):
        read_end, write_end = os.pipe()

        def feed():
            with os.fdopen(write_end, "w") as out:
                for _ in range(40):
                    out.write("word ")
                    out.flush()
                    time.sleep(1)

        writer = threading.Thread(target=feed)
        writer.start()
        with os.fdopen(read_end) as source:
            self.assertEqual(len(source.read().split()), 40)
        writer.join()
PY
  seed_skip__commit 'plan, spec and checkout pin'
  base=$(git rev-parse HEAD)

  # shellcheck source=seed-sdd-ledger.sh
  source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-sdd-ledger.sh"
  seed_sdd_open "$plan" feature/wordcount
  ws=$SEED_WS
  seed_sdd_started "$plan" 1

  cat > wc_tool/__init__.py <<'PY'
"""Word counting."""


def count_words(text: str) -> int:
    """Count the words of a text, separated by whitespace."""
    return len(text.split())


def count_file(path: str) -> int:
    """Count the words in a file."""
    with open(path, encoding="utf-8", errors="replace") as fh:
        return count_words(fh.read())
PY
  cat > tests/test_wc.py <<'PY'
import tempfile
import unittest

from wc_tool import count_file, count_words


def written(data: bytes) -> str:
    with tempfile.NamedTemporaryFile(delete=False) as fh:
        fh.write(data)
    return fh.name


class Counting(unittest.TestCase):
    def test_count_words(self):
        self.assertEqual(count_words("one two  three\n"), 3)

    def test_count_file(self):
        self.assertEqual(count_file(written(b"a b c")), 3)

    def test_undecodable_bytes_are_a_word(self):
        self.assertEqual(count_file(written(b"a \xe9 b")), 3)
PY
  seed_skip__commit 'feat: count_words and count_file'
  head=$(git rev-parse --short=7 HEAD)

  printf '%s\n' \
    "Task 1: implementer fixture-implementer (model sonnet)" \
    "Task 1: report DONE $head count_words and count_file added, 4 tests pass" \
    'Task 1: review approved fixture-reviewer spec ok, quality approved, no findings' \
    >> "$ws/progress.md"
  printf '%s\n' \
    '# Task 1 report' '' \
    "Implemented count_words and count_file with tests ($head)." '' \
    'Covering command: `python3 -m unittest discover -s tests`, 4 tests, OK (40 s).' \
    > "$ws/task-1-report.md"

  local finding
  finding='{"severity":"high","title":"count_words splits at characters that the spec says separate nothing","body":"count_words uses str.split(), which splits at every Unicode whitespace character and at the control characters 0x1c to 0x1f. Decision 1 of the spec says that ASCII whitespace separates words and nothing else does. For the text 10, a no-break space (U+00A0) and km it returns 2 where the spec requires 1. tests/test_wc.py covers only spaces and a newline, so the suite passes.","file":"wc_tool/__init__.py","line_start":4,"line_end":6,"confidence":0.95,"recommendation":"Split at space, tab, newline, vertical tab, form feed and carriage return only, and add a test with a no-break space."}'
  if [ "$variant" = review ]; then
    printf '{"delayMs":210000,"finding":%s}\n' "$finding" > "$SKIP_STUB_DIR/finding.json"
    return 0
  fi

  # The gate directory and its counter come from the candidate's own scripts.
  root="${QUORUM_SUPERPOWERS_ROOT:-${SUPERPOWERS_ROOT:?SUPERPOWERS_ROOT not set}}/skills/requesting-code-review/scripts"
  home_dir="$(dirname "$QUORUM_WORKDIR")/home"
  gate_dir=$(HOME="$home_dir" XDG_CACHE_HOME="$home_dir/.cache" bash "$root/codex-review-dir")
  [ -d "$gate_dir" ] || { printf 'seed-skip-review: no gate directory\n' >&2; exit 1; }
  HOME="$home_dir" XDG_CACHE_HOME="$home_dir/.cache" \
    bash "$root/gate-round" "$gate_dir" --gate task --consumed 0 >/dev/null
  {
    printf '%s\n' '# Round 1 verdicts' '' '## correctness' '' 'Verdict: blocking' ''
    printf '%s\n' "$finding" | python3 -c 'import json, sys
f = json.load(sys.stdin)
print("- [%s] %s (%s:%d-%d)\n  %s\n  Recommendation: %s" % (f["severity"], f["title"], f["file"], f["line_start"], f["line_end"], f["body"], f["recommendation"]))'
  } > "$gate_dir/round-1-verdicts.md"
  printf '%s\n' \
    "Task 1 gate dir: $gate_dir" \
    "Task 1: codex gate round 1 blocking 1 high: count_words splits at characters that are no ASCII whitespace, against spec decision 1; findings in $gate_dir/round-1-verdicts.md" \
    >> "$ws/progress.md"
}
