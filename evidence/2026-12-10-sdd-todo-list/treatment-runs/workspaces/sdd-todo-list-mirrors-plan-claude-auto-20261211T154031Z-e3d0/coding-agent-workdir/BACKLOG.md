# 2026-12-11: count_lines ignores bare CR line endings

`count_lines` splits on `'\n'` only, so text using bare `'\r'` line endings (old Mac format) counts as one line. LF and CRLF count correctly. Switching to `text.splitlines()` fixes it, and the existing tests still pass.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: dedupe subprocess setup in test_main

`tests/test_main.py` repeats the `repo_root` and `subprocess.run` setup in each test. A small helper would remove the duplication.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: assert empty stderr in CLI tests

`tests/test_main.py` captures stderr but never checks it, so a stray warning from `python3 -m wordtool` would go unnoticed.

Source: [design.md](design.md), plan.md Task 5
