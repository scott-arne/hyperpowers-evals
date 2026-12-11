# 2026-12-10: split_words punctuation constant

`wordtool/split.py` defines its strip set `".,;:!?"` as a local inside `split_words`; it could be a module-level constant. Style only, no behaviour change.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-10: deduplicate test_main setup

`tests/test_main.py` repeats the `repo_root` computation and the `subprocess.run([sys.executable, "-m", "wordtool"], ...)` call in both tests; a helper method would remove the repetition.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-10: count_lines breaks on all Unicode line boundaries

`count_lines` uses `str.splitlines()`, which also breaks on `\v`, `\f`, `\x1c`–`\x1e`, `\x85`, `\u2028` and `\u2029`, not only `\n`, `\r\n` and `\r`. Arguably correct; revisit only if drafts contain those characters and the counts surprise someone.

Source: [design.md](design.md), plan.md final review
