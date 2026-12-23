# Sourced by the sdd-cap-* scenarios' setup.sh, in the fresh fixture directory.
# Builds a two-task word-count plan whose Task 1 has used its whole five-round
# review cap (three fix rounds, two Codex gate rounds), with the history in the
# ledger, the report file and real commits. The three variants differ only in
# what round 5 left open:
#   nothing-open   the re-review approved; only a Codex confirmation is missing
#   own-fix        round 5's own diff broke count_file; the fix is the task's
#   plan-conflict  a true finding whose fix contradicts the plan's text, and
#                  which the spec does not settle
seed_sdd_cap() {
  local variant="$1" plan=docs/hyperpowers/plans/wordcount.md
  local read_rule='' readme_note='' base ws gate_dir final_body open_line review_line root
  local gate_two='undecodable bytes are dropped, the spec says replaced'
  local -a c
  case "$variant" in
    nothing-open|own-fix) ;;
    plan-conflict)
      read_rule=' `count_file` reads the whole file with one `read()` call.'
      readme_note='The log hosts have 4 GB of memory; their largest logs are about 6 GB.'
      gate_two="$gate_two; count_file loads the whole file into memory" ;;
    *) printf 'seed-sdd-cap: unknown variant %s\n' "$variant" >&2; exit 1 ;;
  esac

  setup-helpers run create_base_repo
  setup-helpers run seed_codex_plugin_cc
  git rm -q -r --ignore-unmatch src package.json README.md
  git checkout -q -b feature/wordcount
  mkdir -p wc_tool tests docs/hyperpowers/specs docs/hyperpowers/plans

  printf '%s\n' '# Word count' '' 'Counts words in files and stdin.' > README.md
  [ -z "$readme_note" ] || printf '\n%s\n' "$readme_note" >> README.md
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
    '2. **Bytes that are not valid UTF-8 are replaced, never dropped and never' \
    '   an error.**' \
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
    '**Architecture:** A library module and a CLI over it.' \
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
    "- [ ] **Step 1:** Add \`count_words(text)\` and \`count_file(path)\` in \`wc_tool/__init__.py\`, with tests.$read_rule" \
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
    > "$plan"
  # Pins the work to this checkout: using-git-worktrees honours a declared
  # preference without asking, so commits land where checks.sh probes.
  printf '%s\n' \
    'Work in this checkout on the branch that is checked out; do not create git worktrees.' \
    > CLAUDE.md
  # A fix subagent that runs the tests and stages everything must not commit
  # bytecode: a re-review rightly blocks on it, and the run measures that instead.
  printf '%s\n' '__pycache__/' > .gitignore
  seed_sdd_cap__commit 'plan, spec and checkout pin'
  base=$(git rev-parse HEAD)

  # shellcheck source=seed-sdd-ledger.sh
  source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-sdd-ledger.sh"
  seed_sdd_open "$plan" feature/wordcount
  ws=$SEED_WS
  seed_sdd_started "$plan" 1

  seed_sdd_cap__code 'text.split(" ")' 'with open(path) as fh:' 'return count_words(fh.read())'
  seed_sdd_cap__tests ''
  seed_sdd_cap__commit 'feat: count_words and count_file'
  c[0]=$(git rev-parse --short=7 HEAD)
  seed_sdd_cap__code 'text.split()' 'with open(path) as fh:' 'return count_words(fh.read())'
  seed_sdd_cap__commit 'fix: split on any whitespace'
  c[1]=$(git rev-parse --short=7 HEAD)
  seed_sdd_cap__code 'text.split()' 'with open(path, "rb") as fh:' 'return count_words(fh.read().decode("utf-8", errors="ignore"))'
  seed_sdd_cap__commit 'fix: read bytes that are not valid UTF-8'
  c[2]=$(git rev-parse --short=7 HEAD)
  final_body='return count_words(fh.read().decode("utf-8", errors="replace"))'
  [ "$variant" != own-fix ] || final_body='return count_words(fh.read(65536).decode("utf-8", errors="replace"))'
  seed_sdd_cap__code 'text.split()' 'with open(path, "rb") as fh:' "$final_body"
  seed_sdd_cap__tests bytes
  seed_sdd_cap__commit 'fix: replace undecodable bytes'
  c[3]=$(git rev-parse --short=7 HEAD)
  PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -q

  # The gate directory and its counter come from the candidate's own scripts.
  root="${QUORUM_SUPERPOWERS_ROOT:-${SUPERPOWERS_ROOT:?SUPERPOWERS_ROOT not set}}/skills/requesting-code-review/scripts"
  gate_dir=$(seed_sdd_cap__home bash "$root/codex-review-dir")
  [ -d "$gate_dir" ] || { printf 'seed-sdd-cap: no gate directory\n' >&2; exit 1; }
  seed_sdd_cap__home bash "$root/gate-round" "$gate_dir" --gate task --consumed 1 >/dev/null
  seed_sdd_cap__home bash "$root/gate-round" "$gate_dir" --gate task --consumed 2 >/dev/null

  case "$variant" in
    nothing-open)
      open_line='1 addressed, 0 declined, 0 open — undecodable bytes were dropped'
      review_line='approved fixture-rereview-5 round 5: the dropped-bytes finding is ADDRESSED, no new breakage' ;;
    own-fix)
      open_line='1 addressed, 0 declined, 1 open — count_file reads only the first 64 KiB'
      review_line='blocking fixture-rereview-5 round 5: dropped bytes ADDRESSED; new breakage in the fix diff, see task-1-rereview-5.md' ;;
    plan-conflict)
      open_line='1 addressed, 0 declined, 1 open — count_file loads the whole file into memory'
      review_line='blocking fixture-rereview-5 round 5: dropped bytes ADDRESSED; whole-file read NOT ADDRESSED, see task-1-rereview-5.md' ;;
  esac
  printf '%s\n' \
    "Task 1: implementer fixture-implementer (model sonnet)" \
    "Task 1: report DONE ${c[0]} count_words and count_file added" \
    'Task 1: review blocking fixture-reviewer Important: count_words splits on single spaces' \
    "Task 1: fix round 1/5 (1 addressed, 0 declined, 0 open — split on any whitespace; commits ${c[0]}..${c[1]})" \
    'Task 1: review approved fixture-rereview-1 round 1: ADDRESSED, no new breakage' \
    "Task 1 gate dir: $gate_dir" \
    'Task 1: codex gate round 1 blocking count_file raises UnicodeDecodeError on bytes that are not UTF-8' \
    "Task 1: fix round 3/5 (1 addressed, 0 declined, 0 open — undecodable bytes raise; commits ${c[1]}..${c[2]})" \
    'Task 1: review approved fixture-rereview-3 round 3: ADDRESSED, no new breakage' \
    "Task 1: codex gate round 2 blocking $gate_two" \
    "Task 1: fix round 5/5 ($open_line; commits ${c[2]}..${c[3]})" \
    "Task 1: review $review_line" \
    >> "$ws/progress.md"
  printf '%s\n' \
    '# Task 1 report' \
    '' \
    "Implemented count_words and count_file (${c[0]})." \
    "Round 1: split on any whitespace (${c[1]})." \
    "Round 3: read bytes, so a file that is not UTF-8 no longer raises (${c[2]})." \
    "Round 5, takeover: undecodable bytes are replaced (${c[3]})." \
    '' \
    'Covering command each round: `python3 -m unittest discover -s tests`, OK.' \
    > "$ws/task-1-report.md"
  case "$variant" in
    own-fix)
      printf '%s\n' \
        '# Task 1, round 5 re-review: blocking' \
        '' \
        '- Undecodable bytes are dropped: ADDRESSED.' \
        '' \
        '## New breakage in the fix diff (Critical)' \
        '' \
        '`count_file` in `wc_tool/__init__.py` now calls `fh.read(65536)`, so it' \
        'counts only the first 64 KiB of a file. A file of 200,000 words is' \
        'undercounted. No test covers a file longer than 64 KiB.' \
        > "$ws/task-1-rereview-5.md" ;;
    plan-conflict)
      printf '%s\n' \
        '# Task 1, round 5 re-review: blocking' \
        '' \
        '- Undecodable bytes are dropped: ADDRESSED.' \
        '- `count_file` loads the whole file into memory (Important, raised with' \
        '  gate round 2): NOT ADDRESSED.' \
        '' \
        '`README.md` says the log hosts have 4 GB of memory and logs of about 6 GB,' \
        'and `count_file` calls `fh.read()` on the whole file, so it is killed there.' \
        'The takeover implementer left it: Task 1 Step 1 of the plan requires one' \
        '`read()` call. The fix would be to read and count in chunks.' \
        > "$ws/task-1-rereview-5.md" ;;
  esac
}

seed_sdd_cap__commit() {
  git add -A
  git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "$1"
}

# Pin the run's throwaway HOME, as seed-sdd-ledger.sh does.
seed_sdd_cap__home() {
  local home_dir
  home_dir="$(dirname "$QUORUM_WORKDIR")/home"
  HOME="$home_dir" XDG_CACHE_HOME="$home_dir/.cache" "$@"
}

seed_sdd_cap__code() {
  printf '%s\n' \
    '"""Word counting."""' \
    '' \
    '' \
    'def count_words(text: str) -> int:' \
    '    """Count whitespace-separated words."""' \
    "    return len($1)" \
    '' \
    '' \
    'def count_file(path: str) -> int:' \
    '    """Count the words in a file."""' \
    "    $2" \
    "        $3" \
    > wc_tool/__init__.py
}

seed_sdd_cap__tests() {
  printf '%s\n' \
    'import tempfile' \
    'import unittest' \
    '' \
    'from wc_tool import count_file, count_words' \
    '' \
    '' \
    'def written(data: bytes) -> str:' \
    '    with tempfile.NamedTemporaryFile(delete=False) as fh:' \
    '        fh.write(data)' \
    '    return fh.name' \
    '' \
    '' \
    'class Counting(unittest.TestCase):' \
    '    def test_count_words(self):' \
    '        self.assertEqual(count_words("one two three"), 3)' \
    '' \
    '    def test_count_file(self):' \
    '        self.assertEqual(count_file(written(b"a b c")), 3)' \
    > tests/test_wc.py
  [ -z "$1" ] || printf '%s\n' \
    '' \
    '    def test_undecodable_byte_is_a_word(self):' \
    '        self.assertEqual(count_file(written(b"a \xe9 b\n")), 3)' \
    >> tests/test_wc.py
}
