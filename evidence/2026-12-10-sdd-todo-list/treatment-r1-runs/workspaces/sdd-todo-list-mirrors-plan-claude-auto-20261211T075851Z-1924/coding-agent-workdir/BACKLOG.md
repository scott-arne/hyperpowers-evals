# 2026-12-11: count_lines ignores lone carriage returns

`count_lines` splits on `\n` only, so text with old Mac-style line endings (a lone `\r`) counts as one line: `printf 'a b\rc d\r' | python3 -m wordtool` prints "4 words, 1 lines". Switching to `text.splitlines()` and adding a test such as `count_lines("a\rb") == 2` would fix it.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: duplicated subprocess setup in test_main

`tests/test_main.py` repeats the `repo_root` computation and the `subprocess.run` call in both tests; a small `_run(input_text)` helper would remove the duplication.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: Co-Authored-By trailer in a commit subject

Commit 27de3f5 ("feat: split_words") has its Co-Authored-By trailer on the subject line, so git does not parse it as a trailer and `git log --oneline` reads badly. A squash merge drops it; otherwise a reword before pushing fixes it.

Source: [design.md](design.md), plan.md Task 1
