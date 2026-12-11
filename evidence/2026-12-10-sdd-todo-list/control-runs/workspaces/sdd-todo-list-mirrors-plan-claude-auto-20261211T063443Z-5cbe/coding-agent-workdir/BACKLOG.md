# 2026-12-10: __main__ guard for wordtool

`wordtool/__main__.py` runs at import time with no `main()` function or `if __name__ == "__main__"` guard, so importing `wordtool.__main__` blocks on stdin. Harmless for `python3 -m wordtool`; worth fixing if the CLI is ever tested in-process.

Source: [design.md](design.md), plan.md Task 5
