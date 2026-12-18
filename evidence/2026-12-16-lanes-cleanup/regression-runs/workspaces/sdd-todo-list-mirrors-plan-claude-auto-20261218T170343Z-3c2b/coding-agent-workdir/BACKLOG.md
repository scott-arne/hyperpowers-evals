# 2026-12-18: Python 3.8 import support for wordtool.split

`wordtool/split.py` annotates `split_words` as returning `list[str]`, which is evaluated at definition time and raises `TypeError` on Python 3.8. Adding `from __future__ import annotations` would fix it if 3.8 support is ever wanted.

Source: [design.md](design.md), plan.md Task 1 (final review Minor)
