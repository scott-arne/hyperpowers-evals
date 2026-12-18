# 2026-12-18: Malformed commit message in d5b3024

Commit d5b3024 ("feat: split_words") has its Co-Authored-By trailer on the line right after the subject with no blank line, so `git log --oneline` shows the trailer as part of the subject. A squash merge or history rewrite would clean it up.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-18: Simplify the split_words and count_lines loops

`wordtool/split.py` and `wordtool/lines.py` build their results with explicit loops and comments that restate the code; each could be a one-line comprehension/generator with no behaviour change.

Source: [design.md](design.md), plan.md Tasks 1 and 4

# 2026-12-18: tests/test_main.py depends on the working directory

The subprocess in `tests/test_main.py` runs `python3 -m wordtool` without setting `cwd`, so the tests fail unless run from the repository root (e.g. discovery from /tmp gives 2 failures). Set `cwd` to the repo root derived from the test file's path.

Source: [design.md](design.md), plan.md Task 5
